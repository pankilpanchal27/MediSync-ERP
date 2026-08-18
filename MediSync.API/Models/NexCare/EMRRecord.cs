using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public class EMRRecord : BaseEntity
{
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public Guid? AppointmentId { get; set; }
    public DateTime VisitDate { get; set; } = DateTime.UtcNow;
    public string? ChiefComplaint { get; set; }
    public string? Symptoms { get; set; }
    public string? Diagnosis { get; set; }
    public string? TreatmentPlan { get; set; }
    public string? ClinicalNotes { get; set; }

    // Vitals
    public decimal? WeightKg { get; set; }
    public decimal? HeightCm { get; set; }
    public string? BloodPressure { get; set; }
    public decimal? TemperatureCelsius { get; set; }
    public int? PulseRate { get; set; }
    public int? RespiratoryRate { get; set; }
    public int? OxygenSaturation { get; set; }
    public string? BloodSugar { get; set; }

    public string? FollowUpInstructions { get; set; }
    public DateTime? FollowUpDate { get; set; }

    // Navigation
    public Patient? Patient { get; set; }
    public Doctor? Doctor { get; set; }
    public Appointment? Appointment { get; set; }
    public Prescription? Prescription { get; set; }
    public ICollection<LabOrder> LabOrders { get; set; } = new List<LabOrder>();
}
