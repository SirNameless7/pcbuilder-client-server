using System.ComponentModel.DataAnnotations;

namespace PCBuilder.API.Models
{
    public class ComponentItem
    {
        [Key]
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CategoryCode { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public string? Description { get; set; }

        public string? Socket { get; set; }
        public string? MemoryType { get; set; }   
        public int? RamSlots { get; set; }        
        public int? GpuLengthMm { get; set; }     
        public int? MaxGpuLengthMm { get; set; }  
        public int? Wattage { get; set; }         
        public int? PowerDrawW { get; set; }      

        public ICollection<ComponentImage> Images { get; set; } = new List<ComponentImage>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
        public ICollection<FavoriteItem> FavoritedBy { get; set; } = new List<FavoriteItem>();
    }
}
