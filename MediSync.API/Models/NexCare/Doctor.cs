using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public class Doctor : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid DepartmentId { get; set; }
    public string DoctorCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"Dr. {FirstName} {LastName}";
    public string Specialization { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? LicenseNumber { get; set; }
    public int? ExperienceYears { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? ProfilePicture { get; set; }
    public decimal? ConsultationFee { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public Department? Department { get; set; }
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    public ICollection<EMRRecord> EMRRecords { get; set; } = new List<EMRRecord>();
    public ICollection<DoctorSchedule> Schedules { get; set; } = new List<DoctorSchedule>();
}

public class DoctorSchedule : BaseEntity
{
    public Guid DoctorId { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int SlotDurationMinutes { get; set; } = 30;
    public bool IsAvailable { get; set; } = true;

    // Navigation
    public Doctor? Doctor { get; set; }
}
