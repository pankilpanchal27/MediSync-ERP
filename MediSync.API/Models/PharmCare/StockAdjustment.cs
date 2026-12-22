using MediSync.API.Models.Common;

namespace MediSync.API.Models.PharmCare;

public enum AdjustmentReason { DamageOrExpiry, StockCorrection, Return, Other }

public class StockAdjustment : BaseEntity
{
    public Guid BatchId { get; set; }
    public int QuantityChange { get; set; }   // negative = reduce, positive = add
    public AdjustmentReason Reason { get; set; }
    public string? Notes { get; set; }
    public string AdjustedBy { get; set; } = string.Empty;

    // Navigation
    public MedicineBatch Batch { get; set; } = null!;
}
