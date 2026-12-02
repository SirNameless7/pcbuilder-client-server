namespace PCBuilder.API.Models
{
    /// <summary>
    /// Represents an image associated with a computer component.
    /// </summary>
    public class ComponentImage
    {
        public int Id { get; set; }
        public int ComponentId { get; set; }
        public string ImagePath { get; set; } = string.Empty;
        public bool IsMain { get; set; }

        public ComponentItem? Component { get; set; }
    }
}
