namespace PCBuilder.API.Models
{
    /// <summary>
    /// Represents a user review for a specific component.
    /// </summary>
    public class Review
    {
        public int Id { get; set; }
        public int ComponentId { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsHidden { get; set; } = false;

        public ComponentItem? Component { get; set; }
        public ApplicationUser? User { get; set; }
    }
}
