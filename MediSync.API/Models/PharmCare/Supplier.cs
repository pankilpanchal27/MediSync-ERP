using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public class Supplier : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string ContactPerson { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? GstNo { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public ICollection<MedicineBatch> Batches { get; set; } = [];
    public ICollection<PurchaseOrder> PurchaseOrders { get; set; } = [];
}
