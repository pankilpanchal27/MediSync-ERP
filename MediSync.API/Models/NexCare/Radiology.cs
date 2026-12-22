using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public enum RadiologyOrderStatus { Ordered = 0, ScanCompleted = 1, InProgress = 2, Completed = 3, Cancelled = 4, ProcessingReport = 5 }

public class RadiologyOrder : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public Guid PatientId { get; set; }
    public Guid? DoctorId { get; set; }
    public Guid? EMRRecordId { get; set; }
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public RadiologyOrderStatus Status { get; set; } = RadiologyOrderStatus.Ordered;
    public string? Notes { get; set; }
    public DateTime? ScanCompletedAt { get; set; }
    public decimal TotalFee { get; set; } = 0m;
    public bool IsPaid { get; set; } = false;

    // Navigation
    public Patient? Patient { get; set; }
    public Doctor? Doctor { get; set; }
    public EMRRecord? EMRRecord { get; set; }
    public ICollection<RadiologyOrderScan> Scans { get; set; } = new List<RadiologyOrderScan>();
    public RadiologyReport? Report { get; set; }
}

public class RadiologyOrderScan : BaseEntity
{
    public Guid RadiologyOrderId { get; set; }
    public string ScanName { get; set; } = string.Empty;
    public string? ScanType { get; set; }
    public decimal Price { get; set; }

    // Navigation
    public RadiologyOrder? RadiologyOrder { get; set; }
}

public class RadiologyReport : BaseEntity
{
    public Guid RadiologyOrderId { get; set; }
    public string? Result { get; set; }
    public string? Interpretation { get; set; }
    public string? ReportFilePath { get; set; }
    public DateTime? ScannedAt { get; set; }
    public Guid? ScannedByUserId { get; set; }
    public bool IsAbnormal { get; set; } = false;
    public string? Remarks { get; set; }

    // Navigation
    public RadiologyOrder? RadiologyOrder { get; set; }
}
