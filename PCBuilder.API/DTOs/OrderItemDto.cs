namespace PCBuilder.API.DTOs
{
    /// <summary>
    /// Represents a single item within an order, containing basic information such as the component's name, price, and quantity purchased.
    /// </summary>
    public class OrderItemDto
    {
        /// <summary>
        /// Gets or sets the component identifier.
        /// </summary>
        public int ComponentId { get; set; }

        /// <summary>
        /// Gets or sets the name of the component.
        /// </summary>
        public string ComponentName { get; set; } = string.Empty;

        /// <summary>
        /// Gets or sets the main image URL of the component.
        /// </summary>
        public string MainImageUrl { get; set; } = string.Empty;

        /// <summary>
        /// Gets or sets the price per unit of the component.
        /// </summary>
        public decimal Price { get; set; }

        /// <summary>
        /// Gets or sets the quantity of this component in the order.
        /// </summary>
        public int Quantity { get; set; }
    }
}
