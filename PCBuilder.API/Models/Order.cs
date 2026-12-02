using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PCBuilder.API.Models
{
    public enum OrderStatus
    {
        New,
        WaitingPayment,
        Paid,
        Processing,
        Completed,
        Cancelled
    }

    public class Order
    {
        [Key]
        public int Id { get; set; }

        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        public int? PcId { get; set; }
        public PcBuild? PcBuild { get; set; }

        public bool IsCustomBuild { get; set; } = false;
        public decimal TotalAmount { get; set; }

        public DateTime OrderDate { get; set; } = DateTime.UtcNow;

        public OrderStatus Status { get; set; } = OrderStatus.New;
        
        public string? DeliveryAddress { get; set; }
        public string? PaymentMethod { get; set; }

        public List<OrderComponent> Components { get; set; } = new();
        public List<OrderService> Services { get; set; } = new();

        [NotMapped]
        public bool IsPaymentRequired => Status == OrderStatus.WaitingPayment;
    }

    public class OrderComponent
    {
        public int OrderId { get; set; }
        public Order? Order { get; set; }

        public int ComponentId { get; set; }
        public ComponentItem? Component { get; set; }

        public int Quantity { get; set; } = 1;
    }

    public class OrderService
    {
        public int OrderId { get; set; }
        public Order? Order { get; set; }

        public int ServiceId { get; set; }
        public ServiceItem? Service { get; set; }
    }
}
