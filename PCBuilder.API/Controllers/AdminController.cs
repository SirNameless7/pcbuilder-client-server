using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.Models;

namespace PCBuilder.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly PCBuilderContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public AdminController(PCBuilderContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        [HttpPost("components")]
        public async Task<IActionResult> AddComponent([FromBody] ComponentItem model)
        {
            _context.ComponentItems.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("components/{id}")]
        public async Task<IActionResult> UpdateComponent(int id, [FromBody] ComponentItem model)
        {
            if (id != model.Id) return BadRequest();
            _context.Entry(model).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("components/{id}")]
        public async Task<IActionResult> DeleteComponent(int id)
        {
            var item = await _context.ComponentItems.FindAsync(id);
            if (item == null) return NotFound();
            
            _context.ComponentItems.Remove(item);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _userManager.Users.Select(u => new
            {
                u.Id,
                u.Email,
                u.DisplayName,
                u.UserName
            }).ToListAsync();

            var userRoles = new List<object>();
            foreach (var user in users)
            {
                var appUser = await _userManager.FindByIdAsync(user.Id);
                if (appUser != null)
                {
                    var roles = await _userManager.GetRolesAsync(appUser);
                    userRoles.Add(new { user.Id, user.Email, user.DisplayName, roles });
                }
            }

            return Ok(userRoles);
        }

        public class SetRoleRequest
        {
            public string Role { get; set; } = string.Empty;
        }

        [HttpPost("users/{userId}/roles")]
        public async Task<IActionResult> SetUserRole(string userId, [FromBody] SetRoleRequest request)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound();

            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            await _userManager.AddToRoleAsync(user, request.Role);

            return Ok(new { message = "Role updated." });
        }
    }
}
