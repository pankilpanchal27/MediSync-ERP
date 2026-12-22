using Microsoft.EntityFrameworkCore;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;

namespace MediSync.API.Services.NexCare;

public interface IDashboardService
{
    Task<NexCareDashboardDto> GetDashboardAsync();
}

public class DashboardService : IDashboardService
{
    private readonly MediSyncDbContext _db;
    public DashboardService(MediSyncDbContext db)
    {
        _db = db;
    }

    public async Task<NexCareDashboardDto> GetDashboardAsync()
    {
        var now = DateTime.UtcNow;
        var today = now.Date;

        // Core KPIs
        var totalPatients = await _db.Patients.CountAsync(p => !p.IsDeleted);
        var todayAppointments = await _db.Appointments.CountAsync(a => a.AppointmentDateTime.Date == today && a.Status != AppointmentStatus.Cancelled);
        var pendingAppointments = await _db.Appointments.CountAsync(a => a.Status == AppointmentStatus.Scheduled || a.Status == AppointmentStatus.Confirmed);
        
        var totalDoctors = await _db.Doctors.CountAsync(d => d.IsActive && !d.IsDeleted && d.DoctorCode != "DR-ADMIN" && _db.Departments.Any(dep => dep.Id == d.DepartmentId));
        var totalStaff = await _db.Staff.CountAsync(s => s.IsActive && !s.IsDeleted && _db.Departments.Any(dep => dep.Id == s.DepartmentId));
        var activeDepartments = await _db.Departments.CountAsync(d => d.IsActive && !d.IsDeleted);
        var todayRevenue = (await _db.Appointments.Where(a => a.AppointmentDateTime.Date == today && a.Status != AppointmentStatus.Cancelled).SumAsync(a => (decimal?)a.ConsultationFee) ?? 0)
                         + (await _db.LabOrders.Where(l => l.CreatedAt.Date == today && l.IsPaid && l.Status != LabOrderStatus.Cancelled).SumAsync(l => (decimal?)l.TotalFee) ?? 0);
        
        var monthlyRevenue = (await _db.Appointments.Where(a => a.AppointmentDateTime.Year == now.Year && a.AppointmentDateTime.Month == now.Month && a.Status != AppointmentStatus.Cancelled).SumAsync(a => (decimal?)a.ConsultationFee) ?? 0)
                           + (await _db.LabOrders.Where(l => l.CreatedAt.Year == now.Year && l.CreatedAt.Month == now.Month && l.IsPaid && l.Status != LabOrderStatus.Cancelled).SumAsync(l => (decimal?)l.TotalFee) ?? 0);
        
        var pendingLabOrders = await _db.LabOrders.CountAsync(l => l.Status == LabOrderStatus.Ordered || l.Status == LabOrderStatus.InProgress);
        var todayNewPatients = await _db.Patients.CountAsync(p => p.CreatedAt.Date == today);

        // Monthly Revenue Chart (last 6 months)
        var monthlyRevenueChart = new List<MonthlyRevenueDto>();
        for (int i = 5; i >= 0; i--)
        {
            var targetDate = now.AddMonths(-i);
            var revenue = (await _db.Appointments.Where(a => a.AppointmentDateTime.Year == targetDate.Year && a.AppointmentDateTime.Month == targetDate.Month && a.Status != AppointmentStatus.Cancelled).SumAsync(a => (decimal?)a.ConsultationFee) ?? 0)
                        + (await _db.LabOrders.Where(l => l.CreatedAt.Year == targetDate.Year && l.CreatedAt.Month == targetDate.Month && l.IsPaid && l.Status != LabOrderStatus.Cancelled).SumAsync(l => (decimal?)l.TotalFee) ?? 0);
            monthlyRevenueChart.Add(new MonthlyRevenueDto
            {
                Month = targetDate.ToString("MMM yyyy"),
                Revenue = revenue
            });
        }

        // Appointment Status Chart
        var appointmentStatusChart = await _db.Appointments
            .GroupBy(a => a.Status)
            .Select(g => new AppointmentByStatusDto { Status = g.Key.ToString(), Count = g.Count() })
            .ToListAsync();

        // Top Doctors by appointment count
        var topDoctors = await _db.Appointments
            .Include(a => a.Doctor)
            .GroupBy(a => new { a.DoctorId, a.Doctor!.FirstName, a.Doctor.LastName, a.Doctor.Specialization })
            .OrderByDescending(g => g.Count())
            .Take(5)
            .Select(g => new TopDoctorDto
            {
                DoctorName = $"Dr. {g.Key.FirstName} {g.Key.LastName}",
                Specialization = g.Key.Specialization,
                AppointmentCount = g.Count()
            })
            .ToListAsync();

        // Department load
        var departmentLoad = await _db.Appointments
            .Include(a => a.Doctor).ThenInclude(d => d!.Department)
            .Where(a => a.AppointmentDateTime >= today.AddDays(-30))
            .GroupBy(a => a.Doctor!.Department!.Name)
            .Select(g => new DepartmentLoadDto { Department = g.Key, PatientCount = g.Count() })
            .OrderByDescending(d => d.PatientCount)
            .Take(6)
            .ToListAsync();

        return new NexCareDashboardDto
        {
            TotalPatients = totalPatients,
            TodayAppointments = todayAppointments,
            PendingAppointments = pendingAppointments,
            TotalDoctors = totalDoctors,
            TotalStaff = totalStaff,
            ActiveDepartments = activeDepartments,
            TodayRevenue = todayRevenue,
            MonthlyRevenue = monthlyRevenue,
            PendingLabOrders = pendingLabOrders,
            TodayNewPatients = todayNewPatients,
            MonthlyRevenueChart = monthlyRevenueChart,
            AppointmentStatusChart = appointmentStatusChart,
            TopDoctors = topDoctors,
            DepartmentLoad = departmentLoad
        };
    }
}
