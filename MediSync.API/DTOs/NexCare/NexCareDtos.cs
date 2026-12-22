using MediSync.API.Models.NexCare;

namespace MediSync.API.DTOs.NexCare;

// ─── Patient DTOs ──────────────────────────────────────────
public class PatientDto
{
    public Guid Id { get; set; }
    public string PatientCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public DateTime DateOfBirth { get; set; }
    public int Age { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string? BloodGroup { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? PinCode { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string? EmergencyContactRelation { get; set; }
    public string? Allergies { get; set; }
    public string? ChronicConditions { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreatePatientDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateTime DateOfBirth { get; set; }
    public Gender Gender { get; set; }
    public BloodGroup? BloodGroup { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? PinCode { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string? EmergencyContactRelation { get; set; }
    public string? Allergies { get; set; }
    public string? ChronicConditions { get; set; }
}

public class UpdatePatientDto : CreatePatientDto { }

// ─── Doctor DTOs ───────────────────────────────────────────
public class DoctorDto
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string DoctorCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Specialization { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? LicenseNumber { get; set; }
    public int? ExperienceYears { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? ProfilePicture { get; set; }
    public decimal? ConsultationFee { get; set; }
    public Guid DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public bool IsActive { get; set; }
}

public class CreateDoctorDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public string Specialization { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? LicenseNumber { get; set; }
    public int? ExperienceYears { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public decimal? ConsultationFee { get; set; }
    public string? Password { get; set; }
}

public class UpdateDoctorDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public string Specialization { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? LicenseNumber { get; set; }
    public int? ExperienceYears { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public decimal? ConsultationFee { get; set; }
}

// ─── Department DTOs ───────────────────────────────────────
public class DepartmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Location { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; }
    public int DoctorCount { get; set; }
    public int StaffCount { get; set; }
    public bool IsLoginEnabled { get; set; }
    public string? SystemRole { get; set; }
}

public class CreateDepartmentDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Location { get; set; }
    public string? Phone { get; set; }
    public bool IsLoginEnabled { get; set; }
    public string? SystemRole { get; set; }
}

// ─── Appointment DTOs ──────────────────────────────────────
public class AppointmentDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public Guid DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public DateTime AppointmentDateTime { get; set; }
    public int DurationMinutes { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public string Type { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? TokenNumber { get; set; }
    public decimal ConsultationFee { get; set; }
    public bool IsPaid { get; set; }
}

public class CreateAppointmentDto
{
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public DateTime AppointmentDateTime { get; set; }
    public int DurationMinutes { get; set; } = 30;
    public string? Reason { get; set; }
    public string Type { get; set; } = "General Consultation";
    public string? Notes { get; set; }
    public decimal ConsultationFee { get; set; } = 500m;
    public bool IsPaid { get; set; } = false;
}

// ─── EMR DTOs ─────────────────────────────────────────────
public class EMRRecordDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public Guid DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public Guid? AppointmentId { get; set; }
    public DateTime VisitDate { get; set; }
    public string? ChiefComplaint { get; set; }
    public string? Symptoms { get; set; }
    public string? Diagnosis { get; set; }
    public string? TreatmentPlan { get; set; }
    public string? ClinicalNotes { get; set; }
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
}

public class CreateEMRRecordDto
{
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public Guid? AppointmentId { get; set; }
    public string? ChiefComplaint { get; set; }
    public string? Symptoms { get; set; }
    public string? Diagnosis { get; set; }
    public string? TreatmentPlan { get; set; }
    public string? ClinicalNotes { get; set; }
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
}

// ─── Prescription DTOs ─────────────────────────────────────
public class PrescriptionDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public Guid DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public Guid? EMRRecordId { get; set; }
    public DateTime PrescriptionDate { get; set; }
    public string? Notes { get; set; }
    public bool IsDispensed { get; set; }
    public List<PrescriptionItemDto> Items { get; set; } = new();
}

public class PrescriptionItemDto
{
    public Guid Id { get; set; }
    public string MedicineName { get; set; } = string.Empty;
    public string? GenericName { get; set; }
    public string Dosage { get; set; } = string.Empty;
    public string Frequency { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string? Instructions { get; set; }
    public int Quantity { get; set; }
}

public class CreatePrescriptionDto
{
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public Guid? EMRRecordId { get; set; }
    public string? Notes { get; set; }
    public List<CreatePrescriptionItemDto> Items { get; set; } = new();
}

public class CreatePrescriptionItemDto
{
    public string MedicineName { get; set; } = string.Empty;
    public string? GenericName { get; set; }
    public string Dosage { get; set; } = string.Empty;
    public string Frequency { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string? Instructions { get; set; }
    public int Quantity { get; set; }
}

// Billing DTOs removed per architectural change

// ─── Lab DTOs ─────────────────────────────────────────────
public class LabOrderDto
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public Guid? DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public decimal TotalFee { get; set; }
    public bool IsPaid { get; set; }
    public List<LabOrderTestDto> Tests { get; set; } = new();
    public LabReportDto? Report { get; set; }
}

public class LabOrderTestDto
{
    public Guid Id { get; set; }
    public string TestName { get; set; } = string.Empty;
    public string? TestCode { get; set; }
    public string? Category { get; set; }
    public decimal Price { get; set; }
}

public class LabReportDto
{
    public Guid Id { get; set; }
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public string? ReportFilePath { get; set; }
    public DateTime? TestedAt { get; set; }
    public bool IsAbnormal { get; set; }
    public string? Remarks { get; set; }
}

public class CreateLabOrderDto
{
    public Guid PatientId { get; set; }
    public Guid? DoctorId { get; set; }
    public Guid? EMRRecordId { get; set; }
    public string? Notes { get; set; }
    public decimal TotalFee { get; set; }
    public bool IsPaid { get; set; }
    public List<CreateLabTestDto> Tests { get; set; } = new();
}

public class CreateLabTestDto
{
    public string TestName { get; set; } = string.Empty;
    public string? TestCode { get; set; }
    public string? Category { get; set; }
    public decimal Price { get; set; }
}

public class CreateLabReportDto
{
    public Guid LabOrderId { get; set; }
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public bool IsAbnormal { get; set; } = false;
    public string? Remarks { get; set; }
}

// ─── Staff DTOs ────────────────────────────────────────────
public class StaffDto
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string StaffCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public Guid DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public bool IsDepartmentLoginEnabled { get; set; }
    public DateTime JoiningDate { get; set; }
    public string Shift { get; set; } = string.Empty;
    public decimal? Salary { get; set; }
    public bool IsActive { get; set; }
}

public class CreateStaffDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public string Designation { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public DateTime JoiningDate { get; set; }
    public StaffShift Shift { get; set; } = StaffShift.Morning;
    public decimal? Salary { get; set; }
    public string? Role { get; set; } // e.g. Receptionist, LabTechnician
    public string? Password { get; set; }
}

// ─── Dashboard DTOs ────────────────────────────────────────
public class NexCareDashboardDto
{
    public int TotalPatients { get; set; }
    public int TodayAppointments { get; set; }
    public int PendingAppointments { get; set; }
    public int TotalDoctors { get; set; }
    public int TotalStaff { get; set; }
    public int ActiveDepartments { get; set; }
    public decimal TodayRevenue { get; set; }
    public decimal MonthlyRevenue { get; set; }
    public int PendingLabOrders { get; set; }
    public int TodayNewPatients { get; set; }
    public List<MonthlyRevenueDto> MonthlyRevenueChart { get; set; } = new();
    public List<AppointmentByStatusDto> AppointmentStatusChart { get; set; } = new();
    public List<TopDoctorDto> TopDoctors { get; set; } = new();
    public List<DepartmentLoadDto> DepartmentLoad { get; set; } = new();
}

public class MonthlyRevenueDto
{
    public string Month { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}

public class AppointmentByStatusDto
{
    public string Status { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class TopDoctorDto
{
    public string DoctorName { get; set; } = string.Empty;
    public string Specialization { get; set; } = string.Empty;
    public int AppointmentCount { get; set; }
}

public class DepartmentLoadDto
{
    public string Department { get; set; } = string.Empty;
    public int PatientCount { get; set; }
}

// ─── Radiology ──────────────────────────────────────────────
public class RadiologyOrderDto
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public Guid? DoctorId { get; set; }
    public string? DoctorName { get; set; }
    public DateTime OrderDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime? ScanCompletedAt { get; set; }
    public decimal TotalFee { get; set; }
    public bool IsPaid { get; set; }
    public List<RadiologyOrderScanDto> Scans { get; set; } = new();
    public RadiologyReportDto? Report { get; set; }
}

public class RadiologyOrderScanDto
{
    public Guid Id { get; set; }
    public string ScanName { get; set; } = string.Empty;
    public string? ScanType { get; set; }
    public decimal Price { get; set; }
}

public class RadiologyReportDto
{
    public Guid Id { get; set; }
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public string? ReportFilePath { get; set; }
    public DateTime? ScannedAt { get; set; }
    public string? ScannedBy { get; set; }
    public bool IsAbnormal { get; set; }
    public string? Remarks { get; set; }
}

public class CreateRadiologyOrderDto
{
    public Guid PatientId { get; set; }
    public Guid? DoctorId { get; set; }
    public string? Notes { get; set; }
    public List<CreateRadiologyOrderScanDto> Scans { get; set; } = new();
}

public class CreateRadiologyOrderScanDto
{
    public string ScanName { get; set; } = string.Empty;
    public string? ScanType { get; set; }
    public decimal Price { get; set; }
}

public class UpdateRadiologyOrderStatusDto
{
    public string Status { get; set; } = string.Empty;
}

public class UpdateRadiologyOrderPaymentDto
{
    public bool IsPaid { get; set; }
}

public class CreateRadiologyReportDto
{
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public bool IsAbnormal { get; set; }
    public string? Remarks { get; set; }
}
