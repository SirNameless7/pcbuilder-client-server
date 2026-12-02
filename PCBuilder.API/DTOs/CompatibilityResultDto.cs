namespace PCBuilder.API.DTOs
{
    /// <summary>
    /// Result object for PC compatibility checks containing validation errors or warnings.
    /// </summary>
    public class CompatibilityResultDto
    {
        public bool IsValid { get; set; } = true;
        public List<string> Warnings { get; set; } = new List<string>();
        public List<string> Errors { get; set; } = new List<string>();
        public int RecommendedPsuWattage { get; set; }
        public int TotalPowerDraw { get; set; }
    }
}
