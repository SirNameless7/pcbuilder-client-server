using PCBuilder.API.Models;

namespace PCBuilder.API.Interfaces
{
    public interface ICatalogService
    {
        Task<ComponentItem> CreateComponentAsync(ComponentItem item);
        Task<ComponentItem?> UpdateComponentAsync(int id, ComponentItem item);
        Task<bool> DeleteComponentAsync(int id);
    }
}
