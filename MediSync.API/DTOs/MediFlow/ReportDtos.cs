namespace MediSync.API.DTOs.MediFlow;

public record InventoryValuationDto(string Category, string MedicineName, int TotalQuantity, decimal TotalValue);
public record SupplierFulfillmentDto(Guid SupplierId, string SupplierName, int TotalOrdered, int TotalReceived, decimal FulfillmentPercentage);
public record WastageReportDto(string BatchNo, string MedicineName, int QuantityLost, string Reason, decimal FinancialLoss, DateOnly AdjustmentDate);
