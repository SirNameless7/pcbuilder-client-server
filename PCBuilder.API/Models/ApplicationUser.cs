using Microsoft.AspNetCore.Identity;

namespace PCBuilder.API.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string DisplayName { get; set; } = string.Empty;

        public ICollection<Review> Reviews { get; set; } = new List<Review>();
        public ICollection<FavoriteItem> Favorites { get; set; } = new List<FavoriteItem>();
    }
}
