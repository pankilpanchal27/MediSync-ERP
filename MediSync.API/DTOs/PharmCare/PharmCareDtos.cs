namespace MediSync.API.DTOs.PharmCare;

// ─── Medicine DTOs ─────────────────────────────────────────
public record MedicineDto(
    Guid Id, string Name, string GenericName, string Category,
    string Manufacturer, string Unit, string HsnCode,
    decimal GstRate, bool IsActive, string? Description,
    int TotalStock  // computed from batches
);

public record CreateMedicineDto(
    string Name, string GenericName, string Category,
    string Manufacturer, string Unit, string HsnCode,
    decimal GstRate = 12m, string? Description = null
);

public record UpdateMedicineDto(
    string Name, string GenericName, string Category,
    string Manufacturer, string Unit, string HsnCode,
    decimal GstRate, bool IsActive, string? Description
);

// ─── Supplier DTOs ─────────────────────────────────────────
public record SupplierDto(
    Guid Id, string Name, string ContactPerson, string Phone,
    string? Email, string? Address, string? GstNo, bool IsActive
);

public record CreateSupplierDto(
    string Name, string ContactPerson, string Phone,
    string? Email, string? Address, string? GstNo
);

public record UpdateSupplierDto(
    string Name, string ContactPerson, string Phone,
    string? Email, string? Address, string? GstNo, bool IsActive
);

// ─── MedicineBatch DTOs ────────────────────────────────────
public record MedicineBatchDto(
    Guid Id, Guid MedicineId, string MedicineName,
    Guid? SupplierId, string? SupplierName,
    string BatchNo, DateOnly MfgDate, DateOnly ExpiryDate,
    decimal PurchasePrice, decimal SellingPrice,
    int InitialQty, int CurrentQty, bool IsActive,
    bool IsExpired, bool IsLowStock
);

public record CreateBatchDto(
    Guid MedicineId, Guid? SupplierId,
    string BatchNo, DateOnly MfgDate, DateOnly ExpiryDate,
    decimal PurchasePrice, decimal SellingPrice, int InitialQty
);

// ─── Purchase Order DTOs ────────────────────────────────────
public record PurchaseOrderDto(
    Guid Id, string PoNumber, Guid SupplierId, string SupplierName,
    DateOnly OrderDate, DateOnly? ExpectedDeliveryDate,
    string Status, decimal TotalAmount, string? Notes,
    List<PurchaseOrderItemDto> Items
);

public record PurchaseOrderItemDto(
    Guid Id, Guid MedicineId, string MedicineName,
    int OrderedQty, int ReceivedQty, decimal UnitPrice, decimal GstRate
);

public record CreatePurchaseOrderDto(
    Guid SupplierId, DateOnly OrderDate, DateOnly? ExpectedDeliveryDate,
    string? Notes, List<CreatePurchaseOrderItemDto> Items
);

public record CreatePurchaseOrderItemDto(
    Guid MedicineId, int OrderedQty, decimal UnitPrice, decimal GstRate
);

public record ReceiveStockDto(
    Guid PurchaseOrderId,
    List<ReceiveItemDto> Items
);

public record ReceiveItemDto(
    Guid PurchaseOrderItemId,
    int ReceivedQty,
    string BatchNo,
    DateOnly MfgDate,
    DateOnly ExpiryDate
);

// ─── Sale Invoice DTOs ─────────────────────────────────────
public record SaleInvoiceDto(
    Guid Id, string InvoiceNumber, DateTime InvoiceDate,
    Guid? PrescriptionId, string? PatientName, string? PatientPhone, string? DoctorName,
    decimal SubTotal, decimal DiscountAmount, decimal GstAmount,
    decimal TotalAmount, decimal PaidAmount, decimal BalanceAmount,
    string Status, string PaymentMode, string? Notes, string CreatedBy,
    List<SaleInvoiceItemDto> Items
);

public record SaleInvoiceItemDto(
    Guid Id, Guid MedicineId, string MedicineName,
    Guid? BatchId, string? BatchNo,
    int Qty, decimal UnitPrice, decimal DiscountPercent, decimal GstRate, decimal Amount
);

public record CreateSaleInvoiceDto(
    Guid? PrescriptionId,
    string? PatientName, string? PatientPhone, string? DoctorName,
    decimal DiscountAmount, string PaymentMode, decimal PaidAmount,
    string? Notes, string CreatedBy,
    List<CreateSaleInvoiceItemDto> Items
);

public record CreateSaleInvoiceItemDto(
    Guid MedicineId, Guid? BatchId, int Qty,
    decimal UnitPrice, decimal DiscountPercent
);

// ─── Stock Adjustment DTOs ─────────────────────────────────
public record CreateStockAdjustmentDto(
    Guid BatchId, int QuantityChange, string Reason, string? Notes, string AdjustedBy
);

// ─── Dashboard DTO ─────────────────────────────────────────
public record PharmDashboardDto(
    decimal TodaySales, int TodayInvoices, int TotalMedicines,
    int LowStockCount, int ExpiringCount, int OutOfStockCount,
    List<MonthlySaleDto> MonthlySales,
    List<LowStockAlertDto> LowStockAlerts,
    List<ExpiryAlertDto> ExpiryAlerts
);

public record MonthlySaleDto(string Month, decimal Amount);
public record LowStockAlertDto(string MedicineName, string BatchNo, int CurrentQty);
public record ExpiryAlertDto(string MedicineName, string BatchNo, DateOnly ExpiryDate, int DaysLeft);
