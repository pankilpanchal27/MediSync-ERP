using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public enum AppointmentStatus
{
    Scheduled,
    Confirmed,
    InProgress,
    Completed,
    Cancelled,
    NoShow,
    RescheduleRequested
}

public class Appointment : BaseEntity
{
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public DateTime AppointmentDateTime { get; set; }
    public int DurationMinutes { get; set; } = 30;
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Scheduled;
    public string? Reason { get; set; }
    public string Type { get; set; } = "General Consultation";
    public string? Notes { get; set; }
    public string? TokenNumber { get; set; }
    public decimal ConsultationFee { get; set; } = 500m;
    public bool IsPaid { get; set; } = false;
    public Guid? CreatedByUserId { get; set; }

    // Navigation
    public Patient? Patient { get; set; }
    public Doctor? Doctor { get; set; }
    public EMRRecord? EMRRecord { get; set; }
}
