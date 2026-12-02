using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.Models;
using System.Security.Claims;

namespace PCBuilder.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CatalogController : ControllerBase
    {
        private readonly PCBuilderContext _context;
        private readonly PCBuilder.API.Interfaces.ICatalogService _catalogService;

        public CatalogController(PCBuilderContext context, PCBuilder.API.Interfaces.ICatalogService catalogService)
        {
            _context = context;
            _catalogService = catalogService;
        }

        [HttpGet("components")]
        public async Task<IActionResult> GetComponents([FromQuery] string? category, [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice, [FromQuery] string? sortBy, [FromQuery] int page = 1, [FromQuery] int limit = 10)
        {
            var query = _context.ComponentItems
                .Include(c => c.Images)
                .AsQueryable();

            if (!string.IsNullOrEmpty(category))
                query = query.Where(c => c.CategoryCode == category.ToUpper());

            if (minPrice.HasValue)
                query = query.Where(c => c.Price >= minPrice.Value);

            if (maxPrice.HasValue)
                query = query.Where(c => c.Price <= maxPrice.Value);

            query = sortBy switch
            {
                "price_asc" => query.OrderBy(c => c.Price),
                "price_desc" => query.OrderByDescending(c => c.Price),
                "name_asc" => query.OrderBy(c => c.Name),
                "name_desc" => query.OrderByDescending(c => c.Name),
                _ => query.OrderBy(c => c.Id)
            };

            var total = await query.CountAsync();
            var items = await query.Skip((page - 1) * limit).Take(limit).ToListAsync();

            var dtos = items.Select(c => new PCBuilder.API.DTOs.ComponentItemDto
            {
                Id = c.Id,
                Name = c.Name,
                CategoryCode = c.CategoryCode,
                CategoryName = c.CategoryName,
                Price = c.Price,
                Stock = c.Stock,
                Description = c.Description,
                MainImageUrl = c.Images.FirstOrDefault(i => i.IsMain)?.ImagePath ?? ""
            });

            return Ok(new { total, page, limit, items = dtos });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetComponentDetails(int id)
        {
            var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("Admin");

            var item = await _context.ComponentItems
                .Include(c => c.Images)
                .Include(c => c.Reviews)
                .Include(c => c.FavoritedBy)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (item == null) return NotFound();

            var isFavorite = userId != null && item.FavoritedBy.Any(f => f.UserId == userId);

            var dto = new PCBuilder.API.DTOs.ComponentDetailsDto
            {
                Id = item.Id,
                Name = item.Name,
                CategoryCode = item.CategoryCode,
                CategoryName = item.CategoryName,
                Price = item.Price,
                Stock = item.Stock,
                Description = item.Description,
                Socket = item.Socket,
                MemoryType = item.MemoryType,
                RamSlots = item.RamSlots,
                GpuLengthMm = item.GpuLengthMm,
                MaxGpuLengthMm = item.MaxGpuLengthMm,
                Wattage = item.Wattage,
                PowerDrawW = item.PowerDrawW,
                MainImageUrl = item.Images.FirstOrDefault(i => i.IsMain)?.ImagePath ?? "",
                GalleryImages = item.Images.Select(i => i.ImagePath).ToList(),
                Reviews = item.Reviews
                    .Where(r => isAdmin || !r.IsHidden)
                    .OrderByDescending(r => r.CreatedAt)
                    .Select(r => new PCBuilder.API.DTOs.ReviewDto
                {
                    Id = r.Id,
                    UserId = r.UserId,
                    UserName = r.UserName,
                    Rating = r.Rating,
                    Comment = r.Comment,
                    CreatedAt = r.CreatedAt,
                    IsHidden = r.IsHidden
                }).ToList(),
                IsFavorite = isFavorite
            };

            return Ok(dto);
        }

        public class CreateReviewRequest { public int Rating { get; set; } public string Comment { get; set; } = string.Empty; }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpPost("{id}/reviews")]
        public async Task<IActionResult> AddReview(int id, [FromBody] CreateReviewRequest request)
        {
            var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return Unauthorized();

            var review = new Review
            {
                ComponentId = id,
                UserId = user.Id,
                UserName = user.DisplayName,
                Rating = request.Rating,
                Comment = request.Comment,
                CreatedAt = DateTime.UtcNow
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Review added successfully" });
        }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpPost("{id}/favorite")]
        public async Task<IActionResult> ToggleFavorite(int id)
        {
            var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var existing = await _context.FavoriteItems.FirstOrDefaultAsync(f => f.ComponentId == id && f.UserId == userId);
            if (existing != null)
            {
                _context.FavoriteItems.Remove(existing);
                await _context.SaveChangesAsync();
                return Ok(new { isFavorite = false });
            }
            else
            {
                _context.FavoriteItems.Add(new FavoriteItem { ComponentId = id, UserId = userId });
                await _context.SaveChangesAsync();
                return Ok(new { isFavorite = true });
            }
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var cats = await _context.Categories.ToListAsync();
            return Ok(cats);
        }

        public class ComponentCreateRequest
        {
            public string Name { get; set; } = string.Empty;
            public string CategoryCode { get; set; } = string.Empty;
            public decimal Price { get; set; }
            public int Stock { get; set; }
            public string? Description { get; set; }
            public string? Socket { get; set; }
            public string? MemoryType { get; set; }
            public int? PowerDrawW { get; set; }
            public int? Wattage { get; set; }
            public int? GpuLengthMm { get; set; }
            public int? MaxGpuLengthMm { get; set; }
        }

        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateComponent([FromForm] ComponentCreateRequest dto, IFormFile? image)
        {
            var item = new ComponentItem
            {
                Name = dto.Name,
                CategoryCode = dto.CategoryCode,
                Price = dto.Price,
                Stock = dto.Stock,
                Description = dto.Description,
                Socket = dto.Socket,
                MemoryType = dto.MemoryType,
                PowerDrawW = dto.PowerDrawW,
                Wattage = dto.Wattage,
                GpuLengthMm = dto.GpuLengthMm,
                MaxGpuLengthMm = dto.MaxGpuLengthMm
            };

            var created = await _catalogService.CreateComponentAsync(item);

            if (image != null)
            {
                var path = await SaveImageLocallyAsync(image, created.Name);
                if (path != null)
                {
                    _context.ComponentImages.Add(new ComponentImage { ComponentId = created.Id, ImagePath = path, IsMain = true });
                    await _context.SaveChangesAsync();
                }
            }

            return Ok(created);
        }

        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateComponent(int id, [FromForm] ComponentCreateRequest dto, IFormFile? image)
        {
            var itemUpdates = new ComponentItem
            {
                Name = dto.Name,
                CategoryCode = dto.CategoryCode,
                Price = dto.Price,
                Stock = dto.Stock,
                Description = dto.Description,
                Socket = dto.Socket,
                MemoryType = dto.MemoryType,
                PowerDrawW = dto.PowerDrawW,
                Wattage = dto.Wattage,
                GpuLengthMm = dto.GpuLengthMm,
                MaxGpuLengthMm = dto.MaxGpuLengthMm
            };

            var updated = await _catalogService.UpdateComponentAsync(id, itemUpdates);
            if (updated == null) return NotFound("Товар не найден");

            if (image != null)
            {
                var path = await SaveImageLocallyAsync(image, updated.Name);
                if (path != null)
                {
                    var existingImages = await _context.ComponentImages.Where(i => i.ComponentId == id).ToListAsync();
                    _context.ComponentImages.RemoveRange(existingImages);
                    _context.ComponentImages.Add(new ComponentImage { ComponentId = updated.Id, ImagePath = path, IsMain = true });
                    await _context.SaveChangesAsync();
                }
            }

            return Ok(updated);
        }

        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteComponent(int id)
        {
            var success = await _catalogService.DeleteComponentAsync(id);
            if (!success) return NotFound();
            return Ok(new { message = "Удалено" });
        }

        public class EditReviewRequest { public int Rating { get; set; } public string Comment { get; set; } = string.Empty; }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpPut("reviews/{id}")]
        public async Task<IActionResult> EditReview(int id, [FromBody] EditReviewRequest request)
        {
            var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
            var review = await _context.Reviews.FindAsync(id);
            if (review == null) return NotFound();
            if (review.UserId != userId) return Forbid();

            review.Rating = request.Rating;
            review.Comment = request.Comment;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Review updated" });
        }

        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        [HttpPut("reviews/{id}/toggle-visibility")]
        public async Task<IActionResult> ToggleReviewVisibility(int id)
        {
            var review = await _context.Reviews.FindAsync(id);
            if (review == null) return NotFound();

            review.IsHidden = !review.IsHidden;
            await _context.SaveChangesAsync();

            return Ok(new { isHidden = review.IsHidden });
        }

        private async Task<string?> SaveImageLocallyAsync(IFormFile file, string componentName)
        {
            if (file == null || file.Length == 0) return null;
            
            var folderName = componentName.Replace(" ", "_");
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "components", folderName);
            if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);
            
            var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);
            
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            
            return $"/images/components/{folderName}/{uniqueFileName}";
        }
    }
}
