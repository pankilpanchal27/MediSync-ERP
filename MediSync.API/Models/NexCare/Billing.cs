using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public enum BillStatus { Draft, Pending, PartiallyPaid, Paid, Cancelled, Refunded }
public enum PaymentMethod { Cash, Card, UPI, NetBanking, Insurance, Other }

public class Bill : BaseEntity
{
    public string BillNumber { get; set; } = string.Empty;
    public Guid PatientId { get; set; }
    public Guid? AppointmentId { get; set; }
    public DateTime BillDate { get; set; } = DateTime.UtcNow;
    public decimal SubTotal { get; set; }
    public decimal Discount { get; set; } = 0;
    public decimal TaxAmount { get; set; } = 0;
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; } = 0;
    public decimal BalanceAmount => TotalAmount - PaidAmount;
    public BillStatus Status { get; set; } = BillStatus.Pending;
    public string? Notes { get; set; }
    public Guid GeneratedByUserId { get; set; }

    // Navigation
    public Patient? Patient { get; set; }
    public Appointment? Appointment { get; set; }
    public ICollection<BillItem> Items { get; set; } = new List<BillItem>();
    public ICollection<BillPayment> Payments { get; set; } = new List<BillPayment>();
}

public class BillItem : BaseEntity
{
    public Guid BillId { get; set; }
    public string Description { get; set; } = string.Empty;
    public string? Category { get; set; }
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal Discount { get; set; } = 0;
    public decimal Amount => (UnitPrice * Quantity) - Discount;

    // Navigation
    public Bill? Bill { get; set; }
}

public class BillPayment : BaseEntity
{
    public Guid BillId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? TransactionReference { get; set; }
    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
    public Guid CollectedByUserId { get; set; }

    // Navigation
    public Bill? Bill { get; set; }
}
