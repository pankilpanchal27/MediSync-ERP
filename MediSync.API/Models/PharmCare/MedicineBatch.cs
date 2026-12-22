using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public class MedicineBatch : BaseEntity
{
    public Guid MedicineId { get; set; }
    public Guid? SupplierId { get; set; }
    public string BatchNo { get; set; } = string.Empty;
    public DateOnly MfgDate { get; set; }
    public DateOnly ExpiryDate { get; set; }
    public decimal PurchasePrice { get; set; }          // Price at which it was purchased (per unit)
    public decimal SellingPrice { get; set; }           // MRP / selling price (per unit)
    public int InitialQty { get; set; }
    public int CurrentQty { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public Medicine Medicine { get; set; } = null!;
    public Supplier? Supplier { get; set; }
    public ICollection<SaleInvoiceItem> SaleItems { get; set; } = [];
    public ICollection<StockAdjustment> Adjustments { get; set; } = [];
}
