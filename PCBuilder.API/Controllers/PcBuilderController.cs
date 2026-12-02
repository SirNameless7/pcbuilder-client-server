using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Interfaces;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace PCBuilder.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PcBuilderController : ControllerBase
    {
        private readonly ICompatibilityService _compatibilityService;

        public PcBuilderController(ICompatibilityService compatibilityService)
        {
            _compatibilityService = compatibilityService;
        }

        /// <summary>
        /// Проверяет сборку ПК на совместимость и энергопотребление.
        /// </summary>
        /// <param name="componentIds">Список идентификаторов выбранных компонентов</param>
        /// <returns>Объект с массивами ошибок и предупреждений (CompatibilityResultDto)</returns>
        [HttpPost("validate")]
        public async Task<ActionResult<CompatibilityResultDto>> ValidateBuild([FromBody] List<int> componentIds)
        {
            if (componentIds == null)
            {
                return BadRequest("Список компонентов пуст или передан неверно.");
            }

            var result = await _compatibilityService.ValidateBuildAsync(componentIds);
            return Ok(result);
        }

        /// <summary>
        /// Возвращает рекомендуемую мощность блока питания для сборки.
        /// </summary>
        /// <param name="componentIds">Список идентификаторов выбранных компонентов</param>
        /// <returns>Значение рекомендуемой мощности в Ваттах (int)</returns>
        [HttpPost("recommend-psu")]
        public async Task<ActionResult<int>> RecommendPsu([FromBody] List<int> componentIds)
        {
             if (componentIds == null)
            {
                return BadRequest("Список компонентов пуст или передан неверно.");
            }

            var result = await _compatibilityService.ValidateBuildAsync(componentIds);
            return Ok(result.RecommendedPsuWattage);
        }
    }
}
