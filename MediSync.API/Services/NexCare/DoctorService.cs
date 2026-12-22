using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;
using MediSync.API.Models.Auth;

namespace MediSync.API.Services.NexCare;

public interface IDoctorService
{
    Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId);
    Task<DoctorDto?> GetByIdAsync(Guid id);
    Task<DoctorDto> CreateAsync(CreateDoctorDto dto);
    Task<DoctorDto> UpdateAsync(Guid id, UpdateDoctorDto dto);
    Task DeleteAsync(Guid id);
    Task<List<DoctorDto>> GetByDepartmentAsync(Guid departmentId);
    Task<DoctorDto?> GetByUserIdAsync(Guid userId);
}

public class DoctorService : IDoctorService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;
    private readonly Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> _userManager;

    public DoctorService(MediSyncDbContext db, IMapper mapper, Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> userManager) { 
        _db = db; 
        _mapper = mapper; 
        _userManager = userManager;
    }

    public async Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId)
    {
        var query = _db.Doctors.Include(d => d.Department).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(d => d.FirstName.Contains(search) || d.LastName.Contains(search) || d.Specialization.Contains(search));

        if (departmentId.HasValue)
            query = query.Where(d => d.DepartmentId == departmentId.Value);

        query = query.Where(d => d.DoctorCode != "DR-ADMIN" && _db.Departments.Any(dep => dep.Id == d.DepartmentId));

        var total = await query.CountAsync();
        var items = await query.OrderBy(d => d.FirstName).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<DoctorDto> { Items = _mapper.Map<List<DoctorDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<DoctorDto?> GetByIdAsync(Guid id)
    {
        var doctor = await _db.Doctors.Include(d => d.Department).FirstOrDefaultAsync(d => d.Id == id);
        return doctor == null ? null : _mapper.Map<DoctorDto>(doctor);
    }

    public async Task<DoctorDto?> GetByUserIdAsync(Guid userId)
    {
        var doctor = await _db.Doctors.Include(d => d.Department).FirstOrDefaultAsync(d => d.UserId == userId);
        return doctor == null ? null : _mapper.Map<DoctorDto>(doctor);
    }

    public async Task<DoctorDto> CreateAsync(CreateDoctorDto dto)
    {
        var doctor = _mapper.Map<Doctor>(dto);
        doctor.DoctorCode = await GenerateDoctorCodeAsync();

        // Create User Account
        var randomSuffix = Guid.NewGuid().ToString().Substring(0, 4);
        var userName = dto.Email ?? $"{dto.FirstName.ToLower()}.{dto.LastName.ToLower()}{randomSuffix}";
        
        var user = new ApplicationUser
        {
            UserName = userName,
            Email = dto.Email ?? $"{userName}@medisync.local",
            FullName = $"Dr. {dto.FirstName} {dto.LastName}",
            IsActive = true
        };

        var password = string.IsNullOrWhiteSpace(dto.Password) ? "MediSync@123" : dto.Password;
        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded)
            throw new ArgumentException($"Failed to create user: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        
        await _userManager.AddToRoleAsync(user, "Doctor");

        doctor.UserId = user.Id;
        _db.Doctors.Add(doctor);
        await _db.SaveChangesAsync();
        return _mapper.Map<DoctorDto>(doctor);
    }

    public async Task<DoctorDto> UpdateAsync(Guid id, UpdateDoctorDto dto)
    {
        var doctor = await _db.Doctors.Include(d => d.Department).FirstOrDefaultAsync(d => d.Id == id)
            ?? throw new KeyNotFoundException($"Doctor {id} not found.");
        _mapper.Map(dto, doctor);
        await _db.SaveChangesAsync();
        return _mapper.Map<DoctorDto>(doctor);
    }

    public async Task DeleteAsync(Guid id)
    {
        var doctor = await _db.Doctors.FindAsync(id) ?? throw new KeyNotFoundException($"Doctor {id} not found.");
        doctor.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<List<DoctorDto>> GetByDepartmentAsync(Guid departmentId)
    {
        var doctors = await _db.Doctors.Include(d => d.Department)
            .Where(d => d.DepartmentId == departmentId && d.IsActive)
            .ToListAsync();
        return _mapper.Map<List<DoctorDto>>(doctors);
    }

    private async Task<string> GenerateDoctorCodeAsync()
    {
        var count = await _db.Doctors.IgnoreQueryFilters().CountAsync();
        return $"DOC{(count + 1):D4}";
    }
}
