using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Interfaces
{
    public interface IOrderService
    {
        Task<OrderResponseDto> CreateOrderAsync(string userId, CheckoutRequestDto request);
        Task<IEnumerable<OrderDto>> GetOrdersByUserAsync(string userId);
        Task<object> GetAllOrdersAsync(int page = 1, int limit = 20);
        Task<OrderResponseDto?> UpdateOrderStatusAsync(int id, OrderStatus status);
        
        /// <summary>
        /// Retrieves detailed information for a specific order.
        /// Applies role-based checks so users can only view their own orders unless they have elevated privileges.
        /// </summary>
        Task<OrderDetailDto?> GetOrderDetailsAsync(int orderId, string userId, string role);
    }
}
