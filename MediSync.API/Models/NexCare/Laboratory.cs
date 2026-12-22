using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public enum LabOrderStatus { Ordered, SampleCollected, InProgress, Completed, Cancelled }

public class LabOrder : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public Guid PatientId { get; set; }
    public Guid? DoctorId { get; set; }
    public Guid? EMRRecordId { get; set; }
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public LabOrderStatus Status { get; set; } = LabOrderStatus.Ordered;
    public string? Notes { get; set; }
    public DateTime? SampleCollectedAt { get; set; }
    public decimal TotalFee { get; set; } = 0m;
    public bool IsPaid { get; set; } = false;

    // Navigation
    public Patient? Patient { get; set; }
    public Doctor? Doctor { get; set; }
    public EMRRecord? EMRRecord { get; set; }
    public ICollection<LabOrderTest> Tests { get; set; } = new List<LabOrderTest>();
    public LabReport? Report { get; set; }
}

public class LabOrderTest : BaseEntity
{
    public Guid LabOrderId { get; set; }
    public string TestName { get; set; } = string.Empty;
    public string? TestCode { get; set; }
    public string? Category { get; set; }
    public decimal Price { get; set; }

    // Navigation
    public LabOrder? LabOrder { get; set; }
}

public class LabReport : BaseEntity
{
    public Guid LabOrderId { get; set; }
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public string? ReportFilePath { get; set; }
    public DateTime? TestedAt { get; set; }
    public Guid? TestedByUserId { get; set; }
    public bool IsAbnormal { get; set; } = false;
    public string? Remarks { get; set; }

    // Navigation
    public LabOrder? LabOrder { get; set; }
}
