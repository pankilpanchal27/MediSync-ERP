using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.Common;
using MediSync.API.Services.NexCare;

namespace MediSync.API.Controllers.NexCare;

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class PatientsController : ControllerBase
{
    private readonly IPatientService _service;
    public PatientsController(IPatientService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] Guid? doctorId = null)
        => Ok(ApiResponse<PagedResult<PatientDto>>.Ok(await _service.GetAllAsync(page, pageSize, search, doctorId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var patient = await _service.GetByIdAsync(id);
        return patient == null ? NotFound(ApiResponse<object>.Fail("Patient not found.")) : Ok(ApiResponse<PatientDto>.Ok(patient));
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string term)
        => Ok(ApiResponse<List<PatientDto>>.Ok(await _service.SearchAsync(term)));

    [HttpPost]
    [Authorize(Roles = "Admin,Receptionist,Doctor")]
    public async Task<IActionResult> Create([FromBody] CreatePatientDto dto)
    {
        var patient = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = patient.Id }, ApiResponse<PatientDto>.Ok(patient, "Patient registered successfully."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Receptionist,Doctor")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePatientDto dto)
        => Ok(ApiResponse<PatientDto>.Ok(await _service.UpdateAsync(id, dto), "Patient updated."));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Patient deleted."));
    }
}

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class DoctorsController : ControllerBase
{
    private readonly IDoctorService _service;
    public DoctorsController(IDoctorService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] Guid? departmentId = null)
        => Ok(ApiResponse<PagedResult<DoctorDto>>.Ok(await _service.GetAllAsync(page, pageSize, search, departmentId)));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var doc = await _service.GetByIdAsync(id);
        return doc == null ? NotFound(ApiResponse<object>.Fail("Doctor not found.")) : Ok(ApiResponse<DoctorDto>.Ok(doc));
    }

    [HttpGet("by-department/{departmentId:guid}")]
    public async Task<IActionResult> GetByDepartment(Guid departmentId)
        => Ok(ApiResponse<List<DoctorDto>>.Ok(await _service.GetByDepartmentAsync(departmentId)));

    [HttpGet("by-user/{userId:guid}")]
    public async Task<IActionResult> GetByUserId(Guid userId)
    {
        var doc = await _service.GetByUserIdAsync(userId);
        return doc == null ? NotFound(ApiResponse<object>.Fail("Doctor not found.")) : Ok(ApiResponse<DoctorDto>.Ok(doc));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateDoctorDto dto)
    {
        var doc = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = doc.Id }, ApiResponse<DoctorDto>.Ok(doc, "Doctor created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDoctorDto dto)
        => Ok(ApiResponse<DoctorDto>.Ok(await _service.UpdateAsync(id, dto), "Doctor updated."));

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Doctor deleted."));
    }
}

[ApiController]
[Route("api/nexcare/[controller]")]
[Authorize]
[Produces("application/json")]
public class DepartmentsController : ControllerBase
{
    private readonly MediSync.API.Data.MediSyncDbContext _db;
    private readonly AutoMapper.IMapper _mapper;
    public DepartmentsController(MediSync.API.Data.MediSyncDbContext db, AutoMapper.IMapper mapper) { _db = db; _mapper = mapper; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var depts = await _db.Departments.Include(d => d.Doctors).Include(d => d.Staff).OrderBy(d => d.Name).ToListAsync();
        return Ok(ApiResponse<List<DepartmentDto>>.Ok(_mapper.Map<List<DepartmentDto>>(depts)));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var dept = await _db.Departments.Include(d => d.Doctors).FirstOrDefaultAsync(d => d.Id == id);
        return dept == null ? NotFound(ApiResponse<object>.Fail("Department not found.")) : Ok(ApiResponse<DepartmentDto>.Ok(_mapper.Map<DepartmentDto>(dept)));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentDto dto)
    {
        var dept = _mapper.Map<MediSync.API.Models.NexCare.Department>(dto);
        _db.Departments.Add(dept);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = dept.Id }, ApiResponse<DepartmentDto>.Ok(_mapper.Map<DepartmentDto>(dept), "Department created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateDepartmentDto dto)
    {
        var dept = await _db.Departments.FindAsync(id);
        if (dept == null) return NotFound(ApiResponse<object>.Fail("Department not found."));
        _mapper.Map(dto, dept);
        await _db.SaveChangesAsync();
        return Ok(ApiResponse<DepartmentDto>.Ok(_mapper.Map<DepartmentDto>(dept), "Department updated."));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var dept = await _db.Departments.FindAsync(id);
        if (dept == null) return NotFound(ApiResponse<object>.Fail("Department not found."));
        dept.IsDeleted = true;
        await _db.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(null!, "Department deleted."));
    }
}
