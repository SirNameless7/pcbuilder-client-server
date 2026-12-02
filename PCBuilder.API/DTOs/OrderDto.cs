namespace PCBuilder.API.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public int Status { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
    }
}
