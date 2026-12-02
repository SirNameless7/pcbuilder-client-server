namespace PCBuilder.API.DTOs
{
    /// <summary>
    /// Represents detailed information about an order, including status, delivery address, payment method, and a list of purchased items.
    /// </summary>
    public class OrderDetailDto
    {
        /// <summary>
        /// Gets or sets the unique identifier of the order.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Gets or sets the date and time when the order was placed.
        /// </summary>
        public DateTime OrderDate { get; set; }

        /// <summary>
        /// Gets or sets the current status of the order.
        /// </summary>
        public int Status { get; set; }

        /// <summary>
        /// Gets or sets the total monetary amount of the order.
        /// </summary>
        public decimal TotalAmount { get; set; }

        /// <summary>
        /// Gets or sets the delivery address provided by the user.
        /// </summary>
        public string? DeliveryAddress { get; set; }

        /// <summary>
        /// Gets or sets the payment method selected by the user.
        /// </summary>
        public string? PaymentMethod { get; set; }

        /// <summary>
        /// Gets or sets the list of items purchased in this order.
        /// </summary>
        public List<OrderItemDto> Items { get; set; } = new();
    }
}
