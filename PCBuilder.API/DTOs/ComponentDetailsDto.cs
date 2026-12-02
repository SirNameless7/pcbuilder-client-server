namespace PCBuilder.API.DTOs
{
    public class ComponentDetailsDto
    {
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

        public string MainImageUrl { get; set; } = string.Empty;
        public List<string> GalleryImages { get; set; } = new List<string>();
        public List<ReviewDto> Reviews { get; set; } = new List<ReviewDto>();
        public bool IsFavorite { get; set; }
    }
}
