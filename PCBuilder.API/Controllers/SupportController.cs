using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;
using System.Security.Claims;

namespace PCBuilder.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SupportController : ControllerBase
    {
        private readonly PCBuilderContext _context;
        private readonly ILogger<SupportController> _logger;

        public SupportController(PCBuilderContext context, ILogger<SupportController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // POST /api/support
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<SupportTicketDto>> CreateTicket([FromBody] CreateSupportTicketDto model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userName = User.FindFirstValue(ClaimTypes.Name) ?? "User";

            if (userId == null)
            {
                return Unauthorized();
            }

            var ticket = new SupportTicket
            {
                UserId = userId,
                UserName = userName,
                Message = model.Message,
                Status = SupportTicketStatus.New,
                CreatedAt = DateTime.UtcNow
            };

            _context.SupportTickets.Add(ticket);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Пользователь {UserId} создал обращение {TicketId}", userId, ticket.Id);

            return CreatedAtAction(nameof(CreateTicket), new { id = ticket.Id }, MapToDto(ticket));
        }

        // GET /api/support/my
        [HttpGet("my")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<SupportTicketDto>>> GetMyTickets()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var tickets = await _context.SupportTickets
                .Where(t => t.UserId == userId)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(tickets.Select(MapToDto));
        }

        // GET /api/support/all
        [HttpGet("all")]
        [Authorize(Roles = "Admin,Moderator")]
        public async Task<ActionResult<IEnumerable<SupportTicketDto>>> GetAllTickets()
        {
            var tickets = await _context.SupportTickets
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(tickets.Select(MapToDto));
        }

        // PUT /api/support/{id}/reply
        [HttpPut("{id}/reply")]
        [Authorize(Roles = "Admin,Moderator")]
        public async Task<IActionResult> ReplyToTicket(int id, [FromBody] ReplySupportTicketDto model)
        {
            var ticket = await _context.SupportTickets.FindAsync(id);
            if (ticket == null)
            {
                return NotFound("Обращение не найдено");
            }

            ticket.Reply = model.Reply;
            ticket.Status = SupportTicketStatus.Resolved;
            await _context.SaveChangesAsync();

            var moderatorName = User.FindFirstValue(ClaimTypes.Name);
            _logger.LogInformation("Модератор {Moderator} ответил на обращение {TicketId}", moderatorName, ticket.Id);

            return NoContent();
        }

        private SupportTicketDto MapToDto(SupportTicket t)
        {
            return new SupportTicketDto
            {
                Id = t.Id,
                UserId = t.UserId,
                UserName = t.UserName,
                Message = t.Message,
                Reply = t.Reply,
                Status = (int)t.Status,
                CreatedAt = t.CreatedAt
            };
        }
    }
}
