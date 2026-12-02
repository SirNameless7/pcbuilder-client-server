using System.ComponentModel.DataAnnotations;

namespace PCBuilder.API.Models
{
    public class ComponentCategory
    {
        [Key]
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
    }
}
