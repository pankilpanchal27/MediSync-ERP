using MediSync.API.Models.Common;
using MediSync.API.Services.MediFlow;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediSync.API.Controllers.MediFlow;

[ApiController]
[Route("api/mediflow/reports")]
[Authorize]
public class ReportController(IReportService svc) : ControllerBase
{
    [HttpGet("valuation")]
    public async Task<IActionResult> GetValuation() =>
        Ok(ApiResponse<object>.Ok(await svc.GetInventoryValuationAsync()));

    [HttpGet("fulfillment")]
    public async Task<IActionResult> GetFulfillment() =>
        Ok(ApiResponse<object>.Ok(await svc.GetSupplierFulfillmentAsync()));

    [HttpGet("wastage")]
    public async Task<IActionResult> GetWastage() =>
        Ok(ApiResponse<object>.Ok(await svc.GetWastageReportAsync()));
}
