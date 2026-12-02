using System.ComponentModel.DataAnnotations;

namespace PCBuilder.API.Models
{
    public class ServiceItem
    {
        [Key]
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
    }
}
