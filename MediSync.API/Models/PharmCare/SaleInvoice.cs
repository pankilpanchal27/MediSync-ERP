using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public enum InvoiceStatus { Draft, Paid, Cancelled }
public enum PaymentMode { Cash, Card, UPI, Insurance, Credit }

public class SaleInvoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; } = DateTime.UtcNow;

    // Optional link to NexCare prescription
    public Guid? PrescriptionId { get; set; }
    public string? PatientName { get; set; }
    public string? PatientPhone { get; set; }
    public string? DoctorName { get; set; }

    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal GstAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount => TotalAmount - PaidAmount;

    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public PaymentMode PaymentMode { get; set; } = PaymentMode.Cash;
    public string? Notes { get; set; }
    public string CreatedBy { get; set; } = string.Empty;  // pharmacist name

    // Navigation
    public ICollection<SaleInvoiceItem> Items { get; set; } = [];
}

public class SaleInvoiceItem : BaseEntity
{
    public Guid SaleInvoiceId { get; set; }
    public Guid MedicineId { get; set; }
    public Guid? BatchId { get; set; }

    public string MedicineName { get; set; } = string.Empty;  // snapshot at time of sale
    public string? BatchNo { get; set; }
    public int Qty { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal GstRate { get; set; }
    public decimal Amount => Qty * UnitPrice * (1 - DiscountPercent / 100);

    // Navigation
    public SaleInvoice SaleInvoice { get; set; } = null!;
    public Medicine Medicine { get; set; } = null!;
    public MedicineBatch? Batch { get; set; }
}
