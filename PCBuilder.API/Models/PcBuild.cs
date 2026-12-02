using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;

namespace PCBuilder.API.Models
{
    public class PcBuild
    {
        [Key]
        public int Id { get; set; }

        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        public List<PcBuildComponent> Components { get; set; } = new();

        [NotMapped]
        public decimal TotalPrice => Components.Sum(c => c.Component?.Price ?? 0);
    }

    public class PcBuildComponent
    {
        public int PcBuildId { get; set; }
        public PcBuild? PcBuild { get; set; }

        public int ComponentId { get; set; }
        public ComponentItem? Component { get; set; }
    }
}
