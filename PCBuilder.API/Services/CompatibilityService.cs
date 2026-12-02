using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Interfaces;
using System.Linq;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace PCBuilder.API.Services
{
    public class CompatibilityService : ICompatibilityService
    {
        private readonly PCBuilderContext _context;

        public CompatibilityService(PCBuilderContext context)
        {
            _context = context;
        }

        public async Task<CompatibilityResultDto> ValidateBuildAsync(IEnumerable<int> componentIds)
        {
            var result = new CompatibilityResultDto();
            
            if (componentIds == null || !componentIds.Any())
                return result;

            var components = await _context.ComponentItems
                .Where(c => componentIds.Contains(c.Id))
                .ToListAsync();

            var cpu = components.FirstOrDefault(c => c.CategoryCode == "CPU");
            var motherboard = components.FirstOrDefault(c => c.CategoryCode == "MB");
            var ram = components.FirstOrDefault(c => c.CategoryCode == "RAM");
            var gpu = components.FirstOrDefault(c => c.CategoryCode == "GPU");
            var psu = components.FirstOrDefault(c => c.CategoryCode == "PSU");
            var caseItem = components.FirstOrDefault(c => c.CategoryCode == "CASE");

            // 1. Socket Check (CPU <-> MB)
            if (cpu != null && motherboard != null)
            {
                if (string.IsNullOrEmpty(cpu.Socket) || string.IsNullOrEmpty(motherboard.Socket) || cpu.Socket != motherboard.Socket)
                {
                    result.Errors.Add($"Сокет процессора ({cpu.Socket ?? "-"}) не совпадает с материнской платой ({motherboard.Socket ?? "-"}).");
                    result.IsValid = false;
                }
            }

            // 2. Memory Type Check (MB <-> RAM)
            if (motherboard != null && ram != null)
            {
                if (string.IsNullOrEmpty(motherboard.MemoryType) || string.IsNullOrEmpty(ram.MemoryType) || motherboard.MemoryType != ram.MemoryType)
                {
                    result.Errors.Add($"Тип оперативной памяти материнской платы ({motherboard.MemoryType ?? "-"}) не совпадает с выбранной ОЗУ ({ram.MemoryType ?? "-"}).");
                    result.IsValid = false;
                }
            }

            // 3. Power Draw Check
            int totalPowerDraw = components.Sum(c => c.PowerDrawW ?? 0);
            result.TotalPowerDraw = totalPowerDraw;
            result.RecommendedPsuWattage = (int)(totalPowerDraw * 1.3); // 30% headroom

            if (psu != null)
            {
                if ((psu.Wattage ?? 0) < totalPowerDraw)
                {
                    result.Errors.Add($"Мощности блока питания ({psu.Wattage ?? 0}Вт) недостаточно для системы (требуется {totalPowerDraw}Вт).");
                    result.IsValid = false;
                }
                else if ((psu.Wattage ?? 0) < result.RecommendedPsuWattage)
                {
                    result.Warnings.Add($"Блок питания подходит впритык. Рекомендуется запас: {result.RecommendedPsuWattage}Вт.");
                }
            }
            else
            {
                if (totalPowerDraw > 0)
                {
                    result.Warnings.Add($"Добавьте блок питания. Рекомендуемая мощность: {result.RecommendedPsuWattage}Вт.");
                }
            }

            // 4. GPU Length Check (CASE <-> GPU)
            if (caseItem != null && gpu != null)
            {
                if (caseItem.MaxGpuLengthMm.HasValue && gpu.GpuLengthMm.HasValue)
                {
                    if (gpu.GpuLengthMm.Value > caseItem.MaxGpuLengthMm.Value)
                    {
                        result.Errors.Add($"Видеокарта слишком длинная ({gpu.GpuLengthMm.Value}мм) для данного корпуса (макс. {caseItem.MaxGpuLengthMm.Value}мм).");
                        result.IsValid = false;
                    }
                }
            }

            return result;
        }
    }
}
