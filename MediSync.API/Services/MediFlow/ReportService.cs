using MediSync.API.Data;
using MediSync.API.DTOs.MediFlow;
using Microsoft.EntityFrameworkCore;

namespace MediSync.API.Services.MediFlow;

public interface IReportService
{
    Task<List<InventoryValuationDto>> GetInventoryValuationAsync();
    Task<List<SupplierFulfillmentDto>> GetSupplierFulfillmentAsync();
    Task<List<WastageReportDto>> GetWastageReportAsync();
}

public class ReportService(MediSyncDbContext db) : IReportService
{
    public async Task<List<InventoryValuationDto>> GetInventoryValuationAsync()
    {
        var batches = await db.MedicineBatches
            .Include(b => b.Medicine)
            .Where(b => b.CurrentQty > 0)
            .ToListAsync();

        return batches
            .GroupBy(b => new { b.Medicine.Category, b.Medicine.Name })
            .Select(g => new InventoryValuationDto(
                Category: string.IsNullOrWhiteSpace(g.Key.Category) ? "Uncategorized" : g.Key.Category,
                MedicineName: g.Key.Name,
                TotalQuantity: g.Sum(b => b.CurrentQty),
                TotalValue: g.Sum(b => b.CurrentQty * b.PurchasePrice)
            ))
            .OrderByDescending(x => x.TotalValue)
            .ToList();
    }

    public async Task<List<SupplierFulfillmentDto>> GetSupplierFulfillmentAsync()
    {
        var pos = await db.PurchaseOrders
            .Include(po => po.Supplier)
            .Include(po => po.Items)
            .Where(po => po.Status != Models.PharmCare.PurchaseOrderStatus.Cancelled)
            .ToListAsync();

        return pos
            .GroupBy(po => po.Supplier)
            .Select(g => {
                var totalOrdered = g.SelectMany(po => po.Items).Sum(i => i.OrderedQty);
                var totalReceived = g.SelectMany(po => po.Items).Sum(i => i.ReceivedQty);
                var pct = totalOrdered == 0 ? 0 : Math.Round((decimal)totalReceived / totalOrdered * 100, 2);
                
                return new SupplierFulfillmentDto(
                    SupplierId: g.Key.Id,
                    SupplierName: g.Key.Name,
                    TotalOrdered: totalOrdered,
                    TotalReceived: totalReceived,
                    FulfillmentPercentage: pct
                );
            })
            .OrderByDescending(x => x.FulfillmentPercentage)
            .ToList();
    }

    public async Task<List<WastageReportDto>> GetWastageReportAsync()
    {
        var adjustments = await db.StockAdjustments
            .Include(a => a.Batch)
            .ThenInclude(b => b.Medicine)
            .Where(a => a.QuantityChange < 0 && (a.Reason == Models.PharmCare.AdjustmentReason.DamageOrExpiry || a.Reason == Models.PharmCare.AdjustmentReason.Other))
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return adjustments
            .Select(a => new WastageReportDto(
                BatchNo: a.Batch.BatchNo,
                MedicineName: a.Batch.Medicine.Name,
                QuantityLost: Math.Abs(a.QuantityChange),
                Reason: a.Reason.ToString(),
                FinancialLoss: Math.Abs(a.QuantityChange) * a.Batch.PurchasePrice,
                AdjustmentDate: DateOnly.FromDateTime(a.CreatedAt)
            ))
            .ToList();
    }
}
