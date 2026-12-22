using MediSync.API.DTOs.PharmCare;
using MediSync.API.Models.Common;
using MediSync.API.Services.PharmCare;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediSync.API.Controllers.PharmCare;

[ApiController]
[Route("api/pharmcare/medicines")]
[Authorize]
public class MedicineController(IMedicineService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? category) =>
        Ok(ApiResponse<object>.Ok(await svc.GetAllAsync(search, category)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await svc.GetByIdAsync(id);
        return result == null ? NotFound(ApiResponse<object>.Fail("Medicine not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories() =>
        Ok(ApiResponse<object>.Ok(await svc.GetCategoriesAsync()));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMedicineDto dto)
    {
        var result = await svc.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<object>.Ok(result));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateMedicineDto dto)
    {
        var result = await svc.UpdateAsync(id, dto);
        return result == null ? NotFound(ApiResponse<object>.Fail("Medicine not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? Ok(ApiResponse<object>.Ok("Deleted")) : NotFound(ApiResponse<object>.Fail("Medicine not found"));
    }
}

[ApiController]
[Route("api/pharmcare/suppliers")]
[Authorize]
public class SupplierController(ISupplierService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search) =>
        Ok(ApiResponse<object>.Ok(await svc.GetAllAsync(search)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await svc.GetByIdAsync(id);
        return result == null ? NotFound(ApiResponse<object>.Fail("Supplier not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSupplierDto dto)
    {
        var result = await svc.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<object>.Ok(result));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSupplierDto dto)
    {
        var result = await svc.UpdateAsync(id, dto);
        return result == null ? NotFound(ApiResponse<object>.Fail("Supplier not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var ok = await svc.DeleteAsync(id);
        return ok ? Ok(ApiResponse<object>.Ok("Deleted")) : NotFound(ApiResponse<object>.Fail("Supplier not found"));
    }
}

[ApiController]
[Route("api/pharmcare/stock")]
[Authorize]
public class StockController(IStockService svc) : ControllerBase
{
    [HttpGet("batches")]
    public async Task<IActionResult> GetBatches([FromQuery] Guid? medicineId, [FromQuery] bool? lowStock, [FromQuery] bool? nearExpiry) =>
        Ok(ApiResponse<object>.Ok(await svc.GetBatchesAsync(medicineId, lowStock, nearExpiry)));

    [HttpGet("available/{medicineId:guid}")]
    public async Task<IActionResult> GetAvailable(Guid medicineId) =>
        Ok(ApiResponse<object>.Ok(await svc.GetAvailableBatchesAsync(medicineId)));

    [HttpPost("batches")]
    public async Task<IActionResult> AddBatch([FromBody] CreateBatchDto dto)
    {
        var result = await svc.AddBatchAsync(dto);
        return Ok(ApiResponse<object>.Ok(result));
    }

    [HttpPost("adjust")]
    public async Task<IActionResult> Adjust([FromBody] CreateStockAdjustmentDto dto)
    {
        var ok = await svc.AdjustStockAsync(dto);
        return ok ? Ok(ApiResponse<object>.Ok("Stock adjusted")) : NotFound(ApiResponse<object>.Fail("Batch not found"));
    }
}

[ApiController]
[Route("api/pharmcare/purchases")]
[Authorize]
public class PurchaseController(IPurchaseService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status) =>
        Ok(ApiResponse<object>.Ok(await svc.GetAllAsync(status)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await svc.GetByIdAsync(id);
        return result == null ? NotFound(ApiResponse<object>.Fail("Purchase order not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderDto dto)
    {
        var result = await svc.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<object>.Ok(result));
    }

    [HttpPost("receive")]
    public async Task<IActionResult> Receive([FromBody] ReceiveStockDto dto)
    {
        var result = await svc.ReceiveStockAsync(dto);
        return result == null ? NotFound(ApiResponse<object>.Fail("Purchase order not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id)
    {
        var ok = await svc.CancelAsync(id);
        return ok ? Ok(ApiResponse<object>.Ok("Cancelled")) : NotFound(ApiResponse<object>.Fail("Purchase order not found"));
    }
}

[ApiController]
[Route("api/pharmcare/sales")]
[Authorize]
public class SaleController(ISaleService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate, [FromQuery] string? patientName) =>
        Ok(ApiResponse<object>.Ok(await svc.GetAllAsync(fromDate, toDate, patientName)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await svc.GetByIdAsync(id);
        return result == null ? NotFound(ApiResponse<object>.Fail("Invoice not found")) : Ok(ApiResponse<object>.Ok(result));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSaleInvoiceDto dto)
    {
        var result = await svc.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<object>.Ok(result));
    }

    [HttpGet("availability/{medicineId:guid}")]
    public async Task<IActionResult> CheckAvailability(Guid medicineId, [FromQuery] int qty = 1) =>
        Ok(ApiResponse<object>.Ok(await svc.CheckAvailabilityAsync(medicineId, qty)));
}

[ApiController]
[Route("api/pharmcare/dashboard")]
public class PharmDashboardController(IPharmDashboardService svc) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get() =>
        Ok(ApiResponse<object>.Ok(await svc.GetDashboardAsync()));
}
