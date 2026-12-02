namespace PCBuilder.API.DTOs
{
    public class ComponentItemDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CategoryCode { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? Description { get; set; }
        public string MainImageUrl { get; set; } = string.Empty;
    }
}
