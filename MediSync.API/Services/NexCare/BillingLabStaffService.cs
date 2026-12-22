using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;
using MediSync.API.Models.Auth;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace MediSync.API.Services.NexCare;

// Billing removed per architectural change
// ─── Lab Service ───────────────────────────────────────────
public interface ILabService
{
    Task<PagedResult<LabOrderDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId, LabOrderStatus? status);
    Task<LabOrderDto?> GetByIdAsync(Guid id);
    Task<LabOrderDto> CreateAsync(CreateLabOrderDto dto);
    Task<LabOrderDto> UpdateStatusAsync(Guid id, LabOrderStatus status);
    Task<LabOrderDto> AddReportAsync(CreateLabReportDto dto);
}

public class LabService : ILabService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public LabService(MediSyncDbContext db, IMapper mapper, IHttpContextAccessor httpContextAccessor) 
    { 
        _db = db; 
        _mapper = mapper; 
        _httpContextAccessor = httpContextAccessor;
    }

    private IQueryable<LabOrder> BaseQuery()
    {
        var query = _db.LabOrders.Include(l => l.Patient).Include(l => l.Doctor).Include(l => l.Tests).Include(l => l.Report).AsQueryable();
        
        var user = _httpContextAccessor.HttpContext?.User;
        if (user != null && user.IsInRole("Doctor") && !user.IsInRole("Admin"))
        {
            var userIdString = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdString, out Guid userId))
            {
                var doctorId = _db.Doctors.Where(d => d.UserId == userId).Select(d => d.Id).FirstOrDefault();
                if (doctorId != Guid.Empty)
                {
                    query = query.Where(l => l.DoctorId == doctorId);
                }
            }
        }

        return query;
    }

    public async Task<PagedResult<LabOrderDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId, LabOrderStatus? status)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(l => l.PatientId == patientId.Value);
        if (doctorId.HasValue) query = query.Where(l => l.DoctorId == doctorId.Value);
        if (status.HasValue) query = query.Where(l => l.Status == status.Value);

        query = query.Where(l => 
            _db.Patients.Any(p => p.Id == l.PatientId) && 
            (l.DoctorId == null || _db.Doctors.Any(d => d.Id == l.DoctorId && _db.Departments.Any(dep => dep.Id == d.DepartmentId)))
        );

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(l => l.OrderDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<LabOrderDto> { Items = _mapper.Map<List<LabOrderDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<LabOrderDto?> GetByIdAsync(Guid id)
    {
        var order = await BaseQuery().FirstOrDefaultAsync(l => l.Id == id);
        return order == null ? null : _mapper.Map<LabOrderDto>(order);
    }

    public async Task<LabOrderDto> CreateAsync(CreateLabOrderDto dto)
    {
        var order = _mapper.Map<LabOrder>(dto);
        order.OrderNumber = await GenerateOrderNumberAsync();
        _db.LabOrders.Add(order);
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == order.Id));
    }

    public async Task<LabOrderDto> UpdateStatusAsync(Guid id, LabOrderStatus status)
    {
        var order = await _db.LabOrders.FindAsync(id) ?? throw new KeyNotFoundException($"Lab order {id} not found.");
        order.Status = status;
        if (status == LabOrderStatus.SampleCollected) order.SampleCollectedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == id));
    }

    public async Task<LabOrderDto> AddReportAsync(CreateLabReportDto dto)
    {
        var order = await BaseQuery().FirstOrDefaultAsync(l => l.Id == dto.LabOrderId)
            ?? throw new KeyNotFoundException($"Lab order {dto.LabOrderId} not found.");

        if (order.Report != null)
            throw new InvalidOperationException("A report already exists for this lab order.");

        var report = new LabReport
        {
            LabOrderId = dto.LabOrderId,
            Result = dto.Result,
            Interpretation = dto.Interpretation,
            IsAbnormal = dto.IsAbnormal,
            Remarks = dto.Remarks,
            TestedAt = DateTime.UtcNow
        };

        order.Status = LabOrderStatus.Completed;
        _db.LabReports.Add(report);
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == dto.LabOrderId));
    }

    private async Task<string> GenerateOrderNumberAsync()
    {
        var count = await _db.LabOrders.IgnoreQueryFilters().CountAsync();
        return $"LAB{DateTime.UtcNow.Year}{(count + 1):D5}";
    }
}

// ─── Staff Service ─────────────────────────────────────────
public interface IStaffService
{
    Task<PagedResult<StaffDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId);
    Task<StaffDto?> GetByIdAsync(Guid id);
    Task<StaffDto> CreateAsync(CreateStaffDto dto);
    Task<StaffDto> UpdateAsync(Guid id, CreateStaffDto dto);
    Task<StaffDto> UpdateStatusAsync(Guid id, bool isActive);
    Task DeleteAsync(Guid id);
}

public class StaffService : IStaffService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;
    private readonly Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> _userManager;

    public StaffService(MediSyncDbContext db, IMapper mapper, Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> userManager) { 
        _db = db; 
        _mapper = mapper; 
        _userManager = userManager;
    }

    private IQueryable<Staff> BaseQuery() => _db.Staff.Include(s => s.Department);

    public async Task<PagedResult<StaffDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId)
    {
        var query = BaseQuery();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(s => s.FirstName.Contains(search) || s.LastName.Contains(search) || s.Designation.Contains(search));
        if (departmentId.HasValue)
            query = query.Where(s => s.DepartmentId == departmentId.Value);

        query = query.Where(s => _db.Departments.Any(dep => dep.Id == s.DepartmentId));

        var total = await query.CountAsync();
        var items = await query.OrderBy(s => s.FirstName).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<StaffDto> { Items = _mapper.Map<List<StaffDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<StaffDto?> GetByIdAsync(Guid id)
    {
        var staff = await BaseQuery().FirstOrDefaultAsync(s => s.Id == id);
        return staff == null ? null : _mapper.Map<StaffDto>(staff);
    }

    public async Task<StaffDto> CreateAsync(CreateStaffDto dto)
    {
        var staff = _mapper.Map<Staff>(dto);
        staff.StaffCode = await GenerateStaffCodeAsync();
        
        var department = await _db.Departments.FindAsync(dto.DepartmentId);
        if (department != null && department.IsLoginEnabled && !string.IsNullOrWhiteSpace(department.SystemRole))
        {
            var randomSuffix = Guid.NewGuid().ToString().Substring(0, 4);
            var userName = dto.Email ?? $"{dto.FirstName.ToLower()}.{dto.LastName.ToLower()}{randomSuffix}";
            
            var user = new ApplicationUser
            {
                UserName = userName,
                Email = dto.Email ?? $"{userName}@medisync.local",
                FullName = $"{dto.FirstName} {dto.LastName}",
                IsActive = true
            };

            var password = string.IsNullOrWhiteSpace(dto.Password) ? "MediSync@123" : dto.Password;
            var result = await _userManager.CreateAsync(user, password);
            if (!result.Succeeded)
                throw new ArgumentException($"Failed to create user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
            
            await _userManager.AddToRoleAsync(user, department.SystemRole);
            staff.UserId = user.Id;
        }

        _db.Staff.Add(staff);
        await _db.SaveChangesAsync();
        return _mapper.Map<StaffDto>(await BaseQuery().FirstAsync(s => s.Id == staff.Id));
    }

    public async Task<StaffDto> UpdateAsync(Guid id, CreateStaffDto dto)
    {
        var staff = await _db.Staff.FindAsync(id) ?? throw new KeyNotFoundException($"Staff {id} not found.");
        _mapper.Map(dto, staff);
        await _db.SaveChangesAsync();
        return _mapper.Map<StaffDto>(await BaseQuery().FirstAsync(s => s.Id == id));
    }

    public async Task<StaffDto> UpdateStatusAsync(Guid id, bool isActive)
    {
        var staff = await _db.Staff.FindAsync(id) ?? throw new KeyNotFoundException($"Staff {id} not found.");
        staff.IsActive = isActive;
        await _db.SaveChangesAsync();
        return _mapper.Map<StaffDto>(await BaseQuery().FirstAsync(s => s.Id == id));
    }

    public async Task DeleteAsync(Guid id)
    {
        var staff = await _db.Staff.FindAsync(id) ?? throw new KeyNotFoundException($"Staff {id} not found.");
        staff.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    private async Task<string> GenerateStaffCodeAsync()
    {
        var count = await _db.Staff.IgnoreQueryFilters().CountAsync();
        return $"STF{(count + 1):D4}";
    }
}
