namespace PCBuilder.API.Models
{
    /// <summary>
    /// Represents a user's favorite component.
    /// </summary>
    public class FavoriteItem
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public int ComponentId { get; set; }

        public ApplicationUser? User { get; set; }
        public ComponentItem? Component { get; set; }
    }
}
