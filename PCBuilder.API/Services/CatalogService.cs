using PCBuilder.API.Data;
using PCBuilder.API.Interfaces;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services
{
    public class CatalogService : ICatalogService
    {
        private readonly PCBuilderContext _context;
        private readonly ILogger<CatalogService> _logger;

        public CatalogService(PCBuilderContext context, ILogger<CatalogService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ComponentItem> CreateComponentAsync(ComponentItem item)
        {
            try
            {
                _context.ComponentItems.Add(item);
                await _context.SaveChangesAsync();
                _logger.LogInformation("Администратор создал новый товар {Name} (ID: {Id})", item.Name, item.Id);
                return item;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Ошибка при создании товара {Name}", item.Name);
                throw;
            }
        }

        public async Task<ComponentItem?> UpdateComponentAsync(int id, ComponentItem itemUpdates)
        {
            var item = await _context.ComponentItems.FindAsync(id);
            if (item == null) return null;

            item.Name = itemUpdates.Name;
            item.Price = itemUpdates.Price;
            item.Stock = itemUpdates.Stock;
            item.CategoryCode = itemUpdates.CategoryCode;
            item.Socket = itemUpdates.Socket;
            item.MemoryType = itemUpdates.MemoryType;
            item.PowerDrawW = itemUpdates.PowerDrawW;
            item.Wattage = itemUpdates.Wattage;
            item.GpuLengthMm = itemUpdates.GpuLengthMm;
            item.MaxGpuLengthMm = itemUpdates.MaxGpuLengthMm;

            await _context.SaveChangesAsync();
            _logger.LogInformation("Администратор обновил товар {Id}", item.Id);
            return item;
        }

        public async Task<bool> DeleteComponentAsync(int id)
        {
            var item = await _context.ComponentItems.FindAsync(id);
            if (item == null) return false;

            _context.ComponentItems.Remove(item);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Администратор удалил товар {Id} из каталога", id);
            return true;
        }
    }
}
