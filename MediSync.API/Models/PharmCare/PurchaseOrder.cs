using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public enum PurchaseOrderStatus { Draft, Ordered, PartiallyReceived, Received, Cancelled }

public class PurchaseOrder : BaseEntity
{
    public string PoNumber { get; set; } = string.Empty;
    public Guid SupplierId { get; set; }
    public DateOnly OrderDate { get; set; }
    public DateOnly? ExpectedDeliveryDate { get; set; }
    public PurchaseOrderStatus Status { get; set; } = PurchaseOrderStatus.Draft;
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public Supplier Supplier { get; set; } = null!;
    public ICollection<PurchaseOrderItem> Items { get; set; } = [];
}

public class PurchaseOrderItem : BaseEntity
{
    public Guid PurchaseOrderId { get; set; }
    public Guid MedicineId { get; set; }
    public int OrderedQty { get; set; }
    public int ReceivedQty { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal GstRate { get; set; }
    public decimal TotalPrice => OrderedQty * UnitPrice;

    // Navigation
    public PurchaseOrder PurchaseOrder { get; set; } = null!;
    public Medicine Medicine { get; set; } = null!;
}
