using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace PCBuilder.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FavoritesController : ControllerBase
    {
        private readonly PCBuilderContext _context;
        private readonly ILogger<FavoritesController> _logger;

        public FavoritesController(PCBuilderContext context, ILogger<FavoritesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Получает список всех избранных товаров текущего пользователя.
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetMyFavorites()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var favorites = await _context.ComponentItems
                .Include(c => c.Images)
                .Where(c => c.FavoritedBy.Any(f => f.UserId == userId))
                .ToListAsync();

            var dtos = favorites.Select(c => new ComponentItemDto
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

            _logger.LogInformation($"Пользователь {userId} запросил список избранных товаров. Количество: {dtos.Count()}");
            return Ok(dtos);
        }

        /// <summary>
        /// Удаляет товар из списка избранного по его ID.
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveFavorite(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var existing = await _context.FavoriteItems.FirstOrDefaultAsync(f => f.ComponentId == id && f.UserId == userId);
            if (existing != null)
            {
                _context.FavoriteItems.Remove(existing);
                await _context.SaveChangesAsync();
                _logger.LogInformation($"Пользователь {userId} удалил товар {id} из избранного.");
                return Ok(new { isFavorite = false, message = "Товар удален из избранного" });
            }
            
            return NotFound(new { message = "Товар не найден в избранном" });
        }
    }
}
