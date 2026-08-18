using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;

namespace MediSync.API.Services.NexCare;

public interface IDoctorService
{
    Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId);
    Task<DoctorDto?> GetByIdAsync(Guid id);
    Task<DoctorDto> CreateAsync(CreateDoctorDto dto);
    Task<DoctorDto> UpdateAsync(Guid id, UpdateDoctorDto dto);
    Task DeleteAsync(Guid id);
    Task<List<DoctorDto>> GetByDepartmentAsync(Guid departmentId);
}

public class DoctorService : IDoctorService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public DoctorService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    public async Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId)
    {
        var query = _db.Doctors.Include(d => d.Department).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(d => d.FirstName.Contains(search) || d.LastName.Contains(search) || d.Specialization.Contains(search));

        if (departmentId.HasValue)
            query = query.Where(d => d.DepartmentId == departmentId.Value);

        var total = await query.CountAsync();
        var items = await query.OrderBy(d => d.FirstName).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<DoctorDto> { Items = _mapper.Map<List<DoctorDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<DoctorDto?> GetByIdAsync(Guid id)
    {
        var doctor = await _db.Doctors.Include(d => d.Department).FirstOrDefaultAsync(d => d.Id == id);
        return doctor == null ? null : _mapper.Map<DoctorDto>(doctor);
    }

    public async Task<DoctorDto> CreateAsync(CreateDoctorDto dto)
    {
        var doctor = _mapper.Map<Doctor>(dto);
        doctor.DoctorCode = await GenerateDoctorCodeAsync();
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
