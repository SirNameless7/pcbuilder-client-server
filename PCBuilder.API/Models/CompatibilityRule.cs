using System.ComponentModel.DataAnnotations;

namespace PCBuilder.API.Models
{
    public class CompatibilityRule
    {
        [Key]
        public int Id { get; set; }
        public string CategoryCode1 { get; set; } = string.Empty;
        public string CategoryCode2 { get; set; } = string.Empty;
        
        // MatchProperty indicates which properties should match 
        // Example: Category1="CPU", Category2="MB", MatchProperty1="Socket", MatchProperty2="Socket"
        public string MatchProperty1 { get; set; } = string.Empty; 
        public string MatchProperty2 { get; set; } = string.Empty;
    }
}
