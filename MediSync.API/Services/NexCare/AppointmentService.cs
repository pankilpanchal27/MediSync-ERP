using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;

namespace MediSync.API.Services.NexCare;

public interface IAppointmentService
{
    Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, DateTime? date, Guid? doctorId, Guid? patientId, AppointmentStatus? status);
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

    public AppointmentService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<Appointment> BaseQuery() =>
        _db.Appointments
            .Include(a => a.Patient)
            .Include(a => a.Doctor).ThenInclude(d => d!.Department);

    public async Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, DateTime? date, Guid? doctorId, Guid? patientId, AppointmentStatus? status)
    {
        var query = BaseQuery();

        if (date.HasValue)
            query = query.Where(a => a.AppointmentDateTime.Date == date.Value.Date);
        if (doctorId.HasValue)
            query = query.Where(a => a.DoctorId == doctorId.Value);
        if (patientId.HasValue)
            query = query.Where(a => a.PatientId == patientId.Value);
        if (status.HasValue)
            query = query.Where(a => a.Status == status.Value);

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

        return _mapper.Map<AppointmentDto>(await BaseQuery().FirstAsync(a => a.Id == appointment.Id));
    }

    public async Task<AppointmentDto> UpdateStatusAsync(Guid id, AppointmentStatus status)
    {
        var appt = await _db.Appointments.FindAsync(id) ?? throw new KeyNotFoundException($"Appointment {id} not found.");
        appt.Status = status;
        await _db.SaveChangesAsync();
        return _mapper.Map<AppointmentDto>(await BaseQuery().FirstAsync(a => a.Id == id));
    }

    public async Task DeleteAsync(Guid id)
    {
        var appt = await _db.Appointments.FindAsync(id) ?? throw new KeyNotFoundException($"Appointment {id} not found.");
        appt.IsDeleted = true;
        await _db.SaveChangesAsync();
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
