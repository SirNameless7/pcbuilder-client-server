using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Interfaces;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services
{
    public class OrderService : IOrderService
    {
        private readonly PCBuilderContext _context;
        private readonly ILogger<OrderService> _logger;

        public OrderService(PCBuilderContext context, ILogger<OrderService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<OrderResponseDto> CreateOrderAsync(string userId, CheckoutRequestDto request)
        {
            try
            {
                var components = await _context.ComponentItems
                    .Where(c => request.ComponentIds.Contains(c.Id))
                    .ToListAsync();

                var totalAmount = components.Sum(c => c.Price);

                var order = new Order
                {
                    UserId = userId,
                    IsCustomBuild = request.IsCustomBuild,
                    TotalAmount = totalAmount,
                    Status = OrderStatus.Processing, 
                    DeliveryAddress = request.DeliveryAddress,
                    PaymentMethod = request.PaymentMethod,
                    OrderDate = DateTime.UtcNow
                };

                var componentGroups = request.ComponentIds.GroupBy(id => id);
                foreach (var group in componentGroups)
                {
                    var comp = components.FirstOrDefault(c => c.Id == group.Key);
                    if (comp != null)
                    {
                        order.Components.Add(new OrderComponent { ComponentId = comp.Id, Quantity = group.Count() });
                    }
                }

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Пользователь {UserId} успешно оформил заказ {OrderId} на сумму {TotalAmount}", userId, order.Id, totalAmount);

                return new OrderResponseDto { Id = order.Id, TotalAmount = order.TotalAmount, Status = order.Status.ToString(), OrderDate = order.OrderDate };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Ошибка при оформлении заказа для пользователя {UserId}", userId);
                throw;
            }
        }

        public async Task<IEnumerable<OrderDto>> GetOrdersByUserAsync(string userId)
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return orders.Select(o => new OrderDto
            {
                Id = o.Id,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                Status = (int)o.Status,
                UserId = o.UserId,
                CustomerName = o.User?.Email ?? o.UserId,
            });
        }

        public async Task<object> GetAllOrdersAsync(int page = 1, int limit = 20)
        {
            var query = _context.Orders
                .Include(o => o.User)
                .OrderByDescending(o => o.OrderDate);

            var total = await query.CountAsync();
            var items = await query.Skip((page - 1) * limit).Take(limit).ToListAsync();

            var dtos = items.Select(o => new OrderDto
            {
                Id = o.Id,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                Status = (int)o.Status,
                UserId = o.UserId,
                CustomerName = o.User?.Email ?? o.UserId
            });

            return new { total, page, limit, items = dtos };
        }

        public async Task<OrderResponseDto?> UpdateOrderStatusAsync(int id, OrderStatus status)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return null;

            var oldStatus = order.Status;
            order.Status = status;
            await _context.SaveChangesAsync();

            _logger.LogInformation("Статус заказа {OrderId} изменен модератором с {OldStatus} на {NewStatus}", order.Id, oldStatus, status);

            return new OrderResponseDto { Id = order.Id, TotalAmount = order.TotalAmount, Status = order.Status.ToString(), OrderDate = order.OrderDate };
        }

        public async Task<OrderDetailDto?> GetOrderDetailsAsync(int orderId, string userId, string role)
        {
            var order = await _context.Orders
                .Include(o => o.Components).ThenInclude(oc => oc.Component)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null) return null;

            // Role check: Only allow if it's the owner OR if role is Admin/Moderator
            if (order.UserId != userId && role != "Admin" && role != "Moderator")
            {
                return null;
            }

            return new OrderDetailDto
            {
                Id = order.Id,
                OrderDate = order.OrderDate,
                Status = (int)order.Status,
                TotalAmount = order.TotalAmount,
                DeliveryAddress = order.DeliveryAddress,
                PaymentMethod = order.PaymentMethod,
                Items = order.Components.Select(oc => new OrderItemDto
                {
                    ComponentId = oc.ComponentId,
                    ComponentName = oc.Component?.Name ?? "Unknown",
                    MainImageUrl = oc.Component?.Images.FirstOrDefault(i => i.IsMain)?.ImagePath ?? "",
                    Price = oc.Component?.Price ?? 0m,
                    Quantity = oc.Quantity
                }).ToList()
            };
        }
    }
}
