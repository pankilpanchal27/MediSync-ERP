using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public class Medicine : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string GenericName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;       // Tablet, Syrup, Injection, etc.
    public string Manufacturer { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;           // Strip, Bottle, Vial, etc.
    public string HsnCode { get; set; } = string.Empty;
    public decimal GstRate { get; set; } = 12m;                // GST percentage
    public bool IsActive { get; set; } = true;
    public string? Description { get; set; }

    // Navigation
    public ICollection<MedicineBatch> Batches { get; set; } = [];
    public ICollection<SaleInvoiceItem> SaleItems { get; set; } = [];
}
