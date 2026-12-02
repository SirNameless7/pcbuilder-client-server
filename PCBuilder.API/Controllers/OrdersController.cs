using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Interfaces;
using PCBuilder.API.Models;
using System.Security.Claims;

namespace PCBuilder.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _orderService.CreateOrderAsync(userId, request);
            return Ok(result);
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var orders = await _orderService.GetOrdersByUserAsync(userId);
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderDetails(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = User.FindFirstValue(ClaimTypes.Role) ?? "";

            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var details = await _orderService.GetOrderDetailsAsync(id, userId, role);
            if (details == null) return NotFound(new { message = "Order not found or access denied." });

            return Ok(details);
        }

        [Authorize(Roles = "Moderator,Admin")]
        [HttpGet("all")]
        public async Task<IActionResult> GetAllOrders([FromQuery] int page = 1, [FromQuery] int limit = 20)
        {
            var result = await _orderService.GetAllOrdersAsync(page, limit);
            return Ok(result);
        }

        public class UpdateStatusRequest
        {
            public OrderStatus Status { get; set; }
        }

        [Authorize(Roles = "Moderator,Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusRequest request)
        {
            var result = await _orderService.UpdateOrderStatusAsync(id, request.Status);
            if (result == null) return NotFound(new { message = "Order not found" });

            return Ok(result);
        }
    }
}
