using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.Common;
using MediSync.API.Models.NexCare;
using MediSync.API.Services.NexCare;
using System.Security.Claims;

namespace MediSync.API.Controllers.NexCare;

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _service;
    public AppointmentsController(IAppointmentService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] DateTime? date = null, [FromQuery] Guid? doctorId = null,
        [FromQuery] Guid? patientId = null, [FromQuery] AppointmentStatus? status = null,
        [FromQuery] Guid? departmentId = null, [FromQuery] Guid? excludeDepartmentId = null)
        => Ok(ApiResponse<PagedResult<AppointmentDto>>.Ok(await _service.GetAllAsync(page, pageSize, date, doctorId, patientId, status, departmentId, excludeDepartmentId)));


    [HttpGet("today")]
    public async Task<IActionResult> Today()
        => Ok(ApiResponse<List<AppointmentDto>>.Ok(await _service.GetTodayAsync()));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var appt = await _service.GetByIdAsync(id);
        return appt == null ? NotFound(ApiResponse<object>.Fail("Appointment not found.")) : Ok(ApiResponse<AppointmentDto>.Ok(appt));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Receptionist,Doctor")]
    public async Task<IActionResult> Create([FromBody] CreateAppointmentDto dto)
    {
        var appt = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = appt.Id }, ApiResponse<AppointmentDto>.Ok(appt, "Appointment booked."));
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] AppointmentStatus status)
        => Ok(ApiResponse<AppointmentDto>.Ok(await _service.UpdateStatusAsync(id, status), "Status updated."));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,Receptionist")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Appointment cancelled."));
    }
}

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class EMRController : ControllerBase
{
    private readonly IEMRService _service;
    public EMRController(IEMRService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] Guid? patientId = null, [FromQuery] Guid? doctorId = null)
        => Ok(ApiResponse<PagedResult<EMRRecordDto>>.Ok(await _service.GetAllAsync(page, pageSize, patientId, doctorId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var emr = await _service.GetByIdAsync(id);
        return emr == null ? NotFound(ApiResponse<object>.Fail("EMR record not found.")) : Ok(ApiResponse<EMRRecordDto>.Ok(emr));
    }

    [HttpGet("patient/{patientId:guid}")]
    public async Task<IActionResult> GetByPatient(Guid patientId)
        => Ok(ApiResponse<List<EMRRecordDto>>.Ok(await _service.GetByPatientAsync(patientId)));

    [HttpPost]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> Create([FromBody] CreateEMRRecordDto dto)
    {
        var emr = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = emr.Id }, ApiResponse<EMRRecordDto>.Ok(emr, "EMR record created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateEMRRecordDto dto)
        => Ok(ApiResponse<EMRRecordDto>.Ok(await _service.UpdateAsync(id, dto), "EMR updated."));
}

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class PrescriptionsController : ControllerBase
{
    private readonly IPrescriptionService _service;
    public PrescriptionsController(IPrescriptionService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] Guid? patientId = null, [FromQuery] Guid? doctorId = null)
        => Ok(ApiResponse<PagedResult<PrescriptionDto>>.Ok(await _service.GetAllAsync(page, pageSize, patientId, doctorId)));

    [HttpGet("patient/{patientId:guid}")]
    public async Task<IActionResult> GetByPatient(Guid patientId)
        => Ok(ApiResponse<List<PrescriptionDto>>.Ok(await _service.GetByPatientAsync(patientId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var prescription = await _service.GetByIdAsync(id);
        return prescription == null ? NotFound(ApiResponse<object>.Fail("Prescription not found.")) : Ok(ApiResponse<PrescriptionDto>.Ok(prescription));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> Create([FromBody] CreatePrescriptionDto dto)
    {
        var prescription = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = prescription.Id }, ApiResponse<PrescriptionDto>.Ok(prescription, "Prescription created."));
    }

    [HttpPatch("{id:guid}/dispense")]
    [Authorize(Roles = "Admin,Pharmacist")]
    public async Task<IActionResult> Dispense(Guid id)
    {
        await _service.MarkDispensedAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Prescription marked as dispensed."));
    }
}


[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class LabController : ControllerBase
{
    private readonly ILabService _service;
    public LabController(ILabService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] Guid? patientId = null, [FromQuery] Guid? doctorId = null, [FromQuery] LabOrderStatus? status = null)
        => Ok(ApiResponse<PagedResult<LabOrderDto>>.Ok(await _service.GetAllAsync(page, pageSize, patientId, doctorId, status)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var order = await _service.GetByIdAsync(id);
        return order == null ? NotFound(ApiResponse<object>.Fail("Lab order not found.")) : Ok(ApiResponse<LabOrderDto>.Ok(order));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> Create([FromBody] CreateLabOrderDto dto)
    {
        var order = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, ApiResponse<LabOrderDto>.Ok(order, "Lab order created."));
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "Admin,LabTechnician")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] LabOrderStatus status)
        => Ok(ApiResponse<LabOrderDto>.Ok(await _service.UpdateStatusAsync(id, status), "Status updated."));

    [HttpPost("report")]
    [Authorize(Roles = "Admin,LabTechnician")]
    public async Task<IActionResult> AddReport([FromBody] CreateLabReportDto dto)
        => Ok(ApiResponse<LabOrderDto>.Ok(await _service.AddReportAsync(dto), "Report submitted."));
}

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class StaffController : ControllerBase
{
    private readonly IStaffService _service;
    public StaffController(IStaffService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] Guid? departmentId = null)
        => Ok(ApiResponse<PagedResult<StaffDto>>.Ok(await _service.GetAllAsync(page, pageSize, search, departmentId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var staff = await _service.GetByIdAsync(id);
        return staff == null ? NotFound(ApiResponse<object>.Fail("Staff not found.")) : Ok(ApiResponse<StaffDto>.Ok(staff));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateStaffDto dto)
    {
        var staff = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = staff.Id }, ApiResponse<StaffDto>.Ok(staff, "Staff member created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateStaffDto dto)
        => Ok(ApiResponse<StaffDto>.Ok(await _service.UpdateAsync(id, dto), "Staff updated."));

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] bool isActive)
        => Ok(ApiResponse<StaffDto>.Ok(await _service.UpdateStatusAsync(id, isActive), "Staff status updated."));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Staff member deleted."));
    }
}

[ApiController]
[Route("api/nexcare/dashboard")]
[Authorize]
[Produces("application/json")]
public class NexCareDashboardController : ControllerBase
{
    private readonly IDashboardService _service;
    public NexCareDashboardController(IDashboardService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> Get()
        => Ok(ApiResponse<NexCareDashboardDto>.Ok(await _service.GetDashboardAsync()));
}

[ApiController]
[Route("api/nexcare/radiologyorders")]
// [Authorize]
public class RadiologyOrderController : ControllerBase
{
    private readonly IRadiologyOrderService _service;
    public RadiologyOrderController(IRadiologyOrderService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, [FromQuery] Guid? patientId = null, [FromQuery] string? search = null, [FromQuery] Guid? doctorId = null)
        => Ok(ApiResponse<PagedResult<RadiologyOrderDto>>.Ok(await _service.GetAllAsync(page, pageSize, status, patientId, search, doctorId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var order = await _service.GetByIdAsync(id);
        return order == null ? NotFound(ApiResponse<object>.Fail("Radiology order not found")) : Ok(ApiResponse<RadiologyOrderDto>.Ok(order));
    }

    [HttpGet("by-patient/{patientId:guid}")]
    public async Task<IActionResult> GetByPatient(Guid patientId)
        => Ok(ApiResponse<List<RadiologyOrderDto>>.Ok(await _service.GetByPatientAsync(patientId)));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRadiologyOrderDto dto)
    {
        var order = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, ApiResponse<RadiologyOrderDto>.Ok(order, "Radiology order created"));
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateRadiologyOrderStatusDto dto)
        => Ok(ApiResponse<RadiologyOrderDto>.Ok(await _service.UpdateStatusAsync(id, dto.Status), "Status updated"));

    [HttpPatch("{id:guid}/payment")]
    public async Task<IActionResult> UpdatePayment(Guid id, [FromBody] UpdateRadiologyOrderPaymentDto dto)
        => Ok(ApiResponse<RadiologyOrderDto>.Ok(await _service.UpdatePaymentAsync(id, dto.IsPaid), "Payment status updated"));

    [HttpPost("{id:guid}/report")]
    public async Task<IActionResult> AddReport(Guid id, [FromBody] CreateRadiologyReportDto dto)
    {
        var userIdStr = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var report = await _service.AddReportAsync(id, dto, userId);
        return Ok(ApiResponse<RadiologyReportDto>.Ok(report, "Radiology report added and order completed"));
    }
}
