using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;

namespace MediSync.API.Services.NexCare;

// ─── EMR Service ───────────────────────────────────────────
public interface IEMRService
{
    Task<PagedResult<EMRRecordDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId);
    Task<EMRRecordDto?> GetByIdAsync(Guid id);
    Task<List<EMRRecordDto>> GetByPatientAsync(Guid patientId);
    Task<EMRRecordDto> CreateAsync(CreateEMRRecordDto dto);
    Task<EMRRecordDto> UpdateAsync(Guid id, CreateEMRRecordDto dto);
}

public class EMRService : IEMRService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public EMRService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<EMRRecord> BaseQuery() =>
        _db.EMRRecords.Include(e => e.Patient).Include(e => e.Doctor);

    public async Task<PagedResult<EMRRecordDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(e => e.PatientId == patientId.Value);
        if (doctorId.HasValue) query = query.Where(e => e.DoctorId == doctorId.Value);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(e => e.VisitDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<EMRRecordDto> { Items = _mapper.Map<List<EMRRecordDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<EMRRecordDto?> GetByIdAsync(Guid id)
    {
        var emr = await BaseQuery().FirstOrDefaultAsync(e => e.Id == id);
        return emr == null ? null : _mapper.Map<EMRRecordDto>(emr);
    }

    public async Task<List<EMRRecordDto>> GetByPatientAsync(Guid patientId)
    {
        var records = await BaseQuery().Where(e => e.PatientId == patientId)
            .OrderByDescending(e => e.VisitDate).ToListAsync();
        return _mapper.Map<List<EMRRecordDto>>(records);
    }

    public async Task<EMRRecordDto> CreateAsync(CreateEMRRecordDto dto)
    {
        var emr = _mapper.Map<EMRRecord>(dto);
        _db.EMRRecords.Add(emr);
        await _db.SaveChangesAsync();
        return _mapper.Map<EMRRecordDto>(await BaseQuery().FirstAsync(e => e.Id == emr.Id));
    }

    public async Task<EMRRecordDto> UpdateAsync(Guid id, CreateEMRRecordDto dto)
    {
        var emr = await _db.EMRRecords.FindAsync(id) ?? throw new KeyNotFoundException($"EMR record {id} not found.");
        _mapper.Map(dto, emr);
        await _db.SaveChangesAsync();
        return _mapper.Map<EMRRecordDto>(await BaseQuery().FirstAsync(e => e.Id == id));
    }
}

// ─── Prescription Service ──────────────────────────────────
public interface IPrescriptionService
{
    Task<List<PrescriptionDto>> GetByPatientAsync(Guid patientId);
    Task<PrescriptionDto?> GetByIdAsync(Guid id);
    Task<PrescriptionDto> CreateAsync(CreatePrescriptionDto dto);
    Task MarkDispensedAsync(Guid id);
}

public class PrescriptionService : IPrescriptionService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public PrescriptionService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<Prescription> BaseQuery() =>
        _db.Prescriptions.Include(p => p.Patient).Include(p => p.Doctor).Include(p => p.Items);

    public async Task<List<PrescriptionDto>> GetByPatientAsync(Guid patientId)
    {
        var prescriptions = await BaseQuery().Where(p => p.PatientId == patientId)
            .OrderByDescending(p => p.PrescriptionDate).ToListAsync();
        return _mapper.Map<List<PrescriptionDto>>(prescriptions);
    }

    public async Task<PrescriptionDto?> GetByIdAsync(Guid id)
    {
        var p = await BaseQuery().FirstOrDefaultAsync(p => p.Id == id);
        return p == null ? null : _mapper.Map<PrescriptionDto>(p);
    }

    public async Task<PrescriptionDto> CreateAsync(CreatePrescriptionDto dto)
    {
        var prescription = _mapper.Map<Prescription>(dto);
        _db.Prescriptions.Add(prescription);
        await _db.SaveChangesAsync();
        return _mapper.Map<PrescriptionDto>(await BaseQuery().FirstAsync(p => p.Id == prescription.Id));
    }

    public async Task MarkDispensedAsync(Guid id)
    {
        var prescription = await _db.Prescriptions.FindAsync(id) ?? throw new KeyNotFoundException($"Prescription {id} not found.");
        prescription.IsDispensed = true;
        prescription.DispensedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}
