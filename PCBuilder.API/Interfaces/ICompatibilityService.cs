using PCBuilder.API.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace PCBuilder.API.Interfaces
{
    /// <summary>
    /// Service for validating PC component compatibility and checking power requirements.
    /// </summary>
    public interface ICompatibilityService
    {
        /// <summary>
        /// Validates a combination of components for physical and electrical compatibility.
        /// </summary>
        Task<CompatibilityResultDto> ValidateBuildAsync(IEnumerable<int> componentIds);
    }
}
