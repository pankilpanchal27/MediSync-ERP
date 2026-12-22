using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

using Microsoft.AspNetCore.SignalR;
using MediSync.API.Hubs;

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
    private readonly IHubContext<DashboardHub> _hub;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public EMRService(MediSyncDbContext db, IMapper mapper, IHubContext<DashboardHub> hub, IHttpContextAccessor httpContextAccessor) 
    { 
        _db = db; 
        _mapper = mapper; 
        _hub = hub;
        _httpContextAccessor = httpContextAccessor;
    }

    private IQueryable<EMRRecord> BaseQuery()
    {
        var query = _db.EMRRecords.Include(e => e.Patient).Include(e => e.Doctor).AsQueryable();

        var user = _httpContextAccessor.HttpContext?.User;
        if (user != null && user.IsInRole("Doctor") && !user.IsInRole("Admin"))
        {
            var userIdString = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdString, out Guid userId))
            {
                var doctorId = _db.Doctors.Where(d => d.UserId == userId).Select(d => d.Id).FirstOrDefault();
                if (doctorId != Guid.Empty)
                {
                    query = query.Where(e => e.DoctorId == doctorId || _db.Appointments.Any(a => a.DoctorId == doctorId && a.PatientId == e.PatientId));
                }
            }
        }

        return query;
    }

    public async Task<PagedResult<EMRRecordDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(e => e.PatientId == patientId.Value);
        if (doctorId.HasValue) query = query.Where(e => e.DoctorId == doctorId.Value);

        query = query.Where(e => 
            _db.Patients.Any(p => p.Id == e.PatientId) && 
            _db.Doctors.Any(d => d.Id == e.DoctorId && _db.Departments.Any(dep => dep.Id == d.DepartmentId))
        );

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

    private async Task HandleFollowUpAppointmentAsync(Guid patientId, Guid doctorId, DateTime? followUpDate)
    {
        if (followUpDate.HasValue)
        {
            var date = followUpDate.Value.Date;
            var exists = await _db.Appointments.AnyAsync(a => 
                a.PatientId == patientId && 
                a.DoctorId == doctorId && 
                a.AppointmentDateTime.Date == date && 
                a.Status != AppointmentStatus.Cancelled);

            if (!exists)
            {
                var dayCount = await _db.Appointments.CountAsync(a =>
                    a.DoctorId == doctorId &&
                    a.AppointmentDateTime.Date == date);
                var tokenNumber = $"T{dayCount + 1:D3}";

                var newAppt = new Appointment
                {
                    PatientId = patientId,
                    DoctorId = doctorId,
                    AppointmentDateTime = date.AddHours(10), // Default to 10:00 AM
                    Reason = "Follow-up",
                    Status = AppointmentStatus.Scheduled,
                    Type = "General Consultation",
                    TokenNumber = tokenNumber
                };
                _db.Appointments.Add(newAppt);
            }
        }
    }

    public async Task<EMRRecordDto> CreateAsync(CreateEMRRecordDto dto)
    {
        var emr = _mapper.Map<EMRRecord>(dto);

        DateTime? visitDate = null;
        if (dto.AppointmentId.HasValue)
        {
            var appt = await _db.Appointments.FindAsync(dto.AppointmentId.Value);
            if (appt != null) visitDate = appt.AppointmentDateTime;
        }
        
        if (!visitDate.HasValue)
        {
            var latestAppt = await _db.Appointments
                .Where(a => a.PatientId == dto.PatientId && a.DoctorId == dto.DoctorId)
                .OrderByDescending(a => a.AppointmentDateTime)
                .FirstOrDefaultAsync();
            if (latestAppt != null) visitDate = latestAppt.AppointmentDateTime;
        }

        emr.VisitDate = visitDate ?? DateTime.UtcNow;

        _db.EMRRecords.Add(emr);

        await HandleFollowUpAppointmentAsync(dto.PatientId, dto.DoctorId, dto.FollowUpDate);

        await _db.SaveChangesAsync();
        await _hub.Clients.All.SendAsync("DashboardUpdated");
        return _mapper.Map<EMRRecordDto>(await BaseQuery().FirstAsync(e => e.Id == emr.Id));
    }

    public async Task<EMRRecordDto> UpdateAsync(Guid id, CreateEMRRecordDto dto)
    {
        var emr = await _db.EMRRecords.FindAsync(id) ?? throw new KeyNotFoundException($"EMR record {id} not found.");
        _mapper.Map(dto, emr);
        
        await HandleFollowUpAppointmentAsync(dto.PatientId, dto.DoctorId, dto.FollowUpDate);

        await _db.SaveChangesAsync();
        await _hub.Clients.All.SendAsync("DashboardUpdated");
        return _mapper.Map<EMRRecordDto>(await BaseQuery().FirstAsync(e => e.Id == id));
    }
}

// ─── Prescription Service ──────────────────────────────────
public interface IPrescriptionService
{
    Task<PagedResult<PrescriptionDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId);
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

    public async Task<PagedResult<PrescriptionDto>> GetAllAsync(int page, int pageSize, Guid? patientId, Guid? doctorId)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(p => p.PatientId == patientId.Value);
        if (doctorId.HasValue) query = query.Where(p => p.DoctorId == doctorId.Value);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(p => p.PrescriptionDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<PrescriptionDto> { Items = _mapper.Map<List<PrescriptionDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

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
