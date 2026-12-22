using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;

namespace MediSync.API.Services.NexCare;

public interface IPatientService
{
    Task<PagedResult<PatientDto>> GetAllAsync(int page, int pageSize, string? search, Guid? doctorId = null);
    Task<PatientDto?> GetByIdAsync(Guid id);
    Task<PatientDto> CreateAsync(CreatePatientDto dto);
    Task<PatientDto> UpdateAsync(Guid id, UpdatePatientDto dto);
    Task DeleteAsync(Guid id);
    Task<List<PatientDto>> SearchAsync(string term);
}

public class PatientService : IPatientService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public PatientService(MediSyncDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<PagedResult<PatientDto>> GetAllAsync(int page, int pageSize, string? search, Guid? doctorId = null)
    {
        var query = _db.Patients.AsQueryable();

        if (doctorId.HasValue)
            query = query.Where(p => p.Appointments.Any(a => a.DoctorId == doctorId.Value));

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p =>
                p.FirstName.Contains(search) ||
                p.LastName.Contains(search) ||
                p.PatientCode.Contains(search) ||
                (p.Phone != null && p.Phone.Contains(search)));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<PatientDto>
        {
            Items = _mapper.Map<List<PatientDto>>(items),
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<PatientDto?> GetByIdAsync(Guid id)
    {
        var patient = await _db.Patients.FindAsync(id);
        return patient == null ? null : _mapper.Map<PatientDto>(patient);
    }

    public async Task<PatientDto> CreateAsync(CreatePatientDto dto)
    {
        var patient = _mapper.Map<Patient>(dto);
        patient.PatientCode = await GeneratePatientCodeAsync();
        _db.Patients.Add(patient);
        await _db.SaveChangesAsync();
        return _mapper.Map<PatientDto>(patient);
    }

    public async Task<PatientDto> UpdateAsync(Guid id, UpdatePatientDto dto)
    {
        var patient = await _db.Patients.FindAsync(id)
            ?? throw new KeyNotFoundException($"Patient {id} not found.");
        _mapper.Map(dto, patient);
        await _db.SaveChangesAsync();
        return _mapper.Map<PatientDto>(patient);
    }

    public async Task DeleteAsync(Guid id)
    {
        var patient = await _db.Patients.FindAsync(id)
            ?? throw new KeyNotFoundException($"Patient {id} not found.");
        patient.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<List<PatientDto>> SearchAsync(string term)
    {
        var patients = await _db.Patients
            .Where(p => p.FirstName.Contains(term) || p.LastName.Contains(term) || p.PatientCode.Contains(term) || (p.Phone != null && p.Phone.Contains(term)))
            .Take(20)
            .ToListAsync();
        return _mapper.Map<List<PatientDto>>(patients);
    }

    private async Task<string> GeneratePatientCodeAsync()
    {
        var count = await _db.Patients.IgnoreQueryFilters().CountAsync();
        return $"PAT{(count + 1):D6}";
    }
}
