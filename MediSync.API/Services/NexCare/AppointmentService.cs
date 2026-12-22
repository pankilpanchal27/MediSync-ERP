using Microsoft.EntityFrameworkCore;
using AutoMapper;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;
using Microsoft.AspNetCore.SignalR;
using MediSync.API.Hubs;

namespace MediSync.API.Services.NexCare;

public interface IAppointmentService
{
    Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, DateTime? date, Guid? doctorId, Guid? patientId, AppointmentStatus? status, Guid? departmentId = null, Guid? excludeDepartmentId = null);
    Task<AppointmentDto?> GetByIdAsync(Guid id);
    Task<AppointmentDto> CreateAsync(CreateAppointmentDto dto);
    Task<AppointmentDto> UpdateStatusAsync(Guid id, AppointmentStatus status);
    Task DeleteAsync(Guid id);
    Task<List<AppointmentDto>> GetTodayAsync();
    Task<List<AppointmentDto>> GetByDoctorAndDateAsync(Guid doctorId, DateTime date);
}


public class AppointmentService : IAppointmentService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IHubContext<DashboardHub> _hub;

    public AppointmentService(MediSyncDbContext db, IMapper mapper, IHttpContextAccessor httpContextAccessor, IHubContext<DashboardHub> hub) 
    { 
        _db = db; 
        _mapper = mapper; 
        _httpContextAccessor = httpContextAccessor;
        _hub = hub;
    }

    private IQueryable<Appointment> BaseQuery()
    {
        var query = _db.Appointments
            .Include(a => a.Patient)
            .Include(a => a.Doctor).ThenInclude(d => d!.Department)
            .AsQueryable();

        var user = _httpContextAccessor.HttpContext?.User;
        if (user != null && user.IsInRole("Doctor") && !user.IsInRole("Admin"))
        {
            var userIdString = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdString, out Guid userId))
            {
                var doctorId = _db.Doctors.Where(d => d.UserId == userId).Select(d => d.Id).FirstOrDefault();
                if (doctorId != Guid.Empty)
                {
                    query = query.Where(a => a.DoctorId == doctorId);
                }
            }
        }

        return query;
    }

    public async Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, DateTime? date, Guid? doctorId, Guid? patientId, AppointmentStatus? status, Guid? departmentId = null, Guid? excludeDepartmentId = null)
    {
        var query = BaseQuery();

        if (departmentId.HasValue)
            query = query.Where(a => a.Doctor != null && a.Doctor.DepartmentId == departmentId.Value && a.Type != "General Consultation");
        if (excludeDepartmentId.HasValue)
            query = query.Where(a => a.Doctor != null && (a.Doctor.DepartmentId != excludeDepartmentId.Value || a.Type == "General Consultation"));
        if (date.HasValue)
            query = query.Where(a => a.AppointmentDateTime.Date == date.Value.Date);
        if (doctorId.HasValue)
            query = query.Where(a => a.DoctorId == doctorId.Value);
        if (patientId.HasValue)
            query = query.Where(a => a.PatientId == patientId.Value);
        if (status.HasValue)
            query = query.Where(a => a.Status == status.Value);

        query = query.Where(a => 
            _db.Patients.Any(p => p.Id == a.PatientId) && 
            _db.Doctors.Any(d => d.Id == a.DoctorId && _db.Departments.Any(dep => dep.Id == d.DepartmentId))
        );

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(a => a.AppointmentDateTime)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<AppointmentDto> { Items = _mapper.Map<List<AppointmentDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<AppointmentDto?> GetByIdAsync(Guid id)
    {
        var appt = await BaseQuery().FirstOrDefaultAsync(a => a.Id == id);
        return appt == null ? null : _mapper.Map<AppointmentDto>(appt);
    }

    public async Task<AppointmentDto> CreateAsync(CreateAppointmentDto dto)
    {
        // Check for conflicts
        var conflict = await _db.Appointments.AnyAsync(a =>
            a.DoctorId == dto.DoctorId &&
            a.AppointmentDateTime == dto.AppointmentDateTime &&
            a.Status != AppointmentStatus.Cancelled);

        if (conflict)
            throw new InvalidOperationException("The selected time slot is already booked for this doctor.");

        var appointment = _mapper.Map<Appointment>(dto);

        // Generate token
        var dayCount = await _db.Appointments.CountAsync(a =>
            a.DoctorId == dto.DoctorId &&
            a.AppointmentDateTime.Date == dto.AppointmentDateTime.Date);
        appointment.TokenNumber = $"T{dayCount + 1:D3}";

        _db.Appointments.Add(appointment);
        await _db.SaveChangesAsync();
        await _hub.Clients.All.SendAsync("DashboardUpdated");

        return _mapper.Map<AppointmentDto>(await BaseQuery().FirstAsync(a => a.Id == appointment.Id));
    }

    public async Task<AppointmentDto> UpdateStatusAsync(Guid id, AppointmentStatus status)
    {
        var appt = await BaseQuery().FirstOrDefaultAsync(a => a.Id == id) ?? throw new KeyNotFoundException($"Appointment {id} not found.");
        appt.Status = status;
        if (status == AppointmentStatus.Cancelled)
        {
            appt.ConsultationFee = 0;
            appt.IsPaid = false;
        }
        await _db.SaveChangesAsync();
        await _hub.Clients.All.SendAsync("DashboardUpdated");
        return _mapper.Map<AppointmentDto>(await BaseQuery().FirstAsync(a => a.Id == id));
    }

    public async Task DeleteAsync(Guid id)
    {
        var appt = await BaseQuery().FirstOrDefaultAsync(a => a.Id == id) ?? throw new KeyNotFoundException($"Appointment {id} not found.");
        appt.IsDeleted = true;
        await _db.SaveChangesAsync();
        await _hub.Clients.All.SendAsync("DashboardUpdated");
    }

    public async Task<List<AppointmentDto>> GetTodayAsync()
    {
        var today = DateTime.UtcNow.Date;
        var items = await BaseQuery()
            .Where(a => a.AppointmentDateTime.Date == today)
            .OrderBy(a => a.AppointmentDateTime)
            .ToListAsync();
        return _mapper.Map<List<AppointmentDto>>(items);
    }

    public async Task<List<AppointmentDto>> GetByDoctorAndDateAsync(Guid doctorId, DateTime date)
    {
        var items = await BaseQuery()
            .Where(a => a.DoctorId == doctorId && a.AppointmentDateTime.Date == date.Date)
            .OrderBy(a => a.AppointmentDateTime)
            .ToListAsync();
        return _mapper.Map<List<AppointmentDto>>(items);
    }
}
