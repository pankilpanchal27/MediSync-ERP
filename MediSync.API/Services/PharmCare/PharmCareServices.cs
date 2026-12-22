using MediSync.API.Data;
using MediSync.API.DTOs.PharmCare;
using MediSync.API.Models.PharmCare;
using MediSync.API.Hubs;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;

namespace MediSync.API.Services.PharmCare;

// ─── Interfaces ────────────────────────────────────────────

public interface IMedicineService
{
    Task<List<MedicineDto>> GetAllAsync(string? search, string? category);
    Task<MedicineDto?> GetByIdAsync(Guid id);
    Task<MedicineDto> CreateAsync(CreateMedicineDto dto);
    Task<MedicineDto?> UpdateAsync(Guid id, UpdateMedicineDto dto);
    Task<bool> DeleteAsync(Guid id);
    Task<List<string>> GetCategoriesAsync();
}

public interface ISupplierService
{
    Task<List<SupplierDto>> GetAllAsync(string? search);
    Task<SupplierDto?> GetByIdAsync(Guid id);
    Task<SupplierDto> CreateAsync(CreateSupplierDto dto);
    Task<SupplierDto?> UpdateAsync(Guid id, UpdateSupplierDto dto);
    Task<bool> DeleteAsync(Guid id);
}

public interface IStockService
{
    Task<List<MedicineBatchDto>> GetBatchesAsync(Guid? medicineId, bool? lowStock, bool? nearExpiry);
    Task<MedicineBatchDto> AddBatchAsync(CreateBatchDto dto);
    Task<bool> AdjustStockAsync(CreateStockAdjustmentDto dto);
    Task<List<MedicineBatchDto>> GetAvailableBatchesAsync(Guid medicineId);
}

public interface IPurchaseService
{
    Task<List<PurchaseOrderDto>> GetAllAsync(string? status);
    Task<PurchaseOrderDto?> GetByIdAsync(Guid id);
    Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto);
    Task<PurchaseOrderDto?> ReceiveStockAsync(ReceiveStockDto dto);
    Task<bool> CancelAsync(Guid id);
}

public interface ISaleService
{
    Task<List<SaleInvoiceDto>> GetAllAsync(DateTime? fromDate, DateTime? toDate, string? patientName);
    Task<SaleInvoiceDto?> GetByIdAsync(Guid id);
    Task<SaleInvoiceDto> CreateAsync(CreateSaleInvoiceDto dto);
    Task<List<MedicineBatchDto>> CheckAvailabilityAsync(Guid medicineId, int qty);
}

public interface IPharmDashboardService
{
    Task<PharmDashboardDto> GetDashboardAsync();
}

// ─── Implementations ───────────────────────────────────────

public class MedicineService(MediSyncDbContext db) : IMedicineService
{
    public async Task<List<MedicineDto>> GetAllAsync(string? search, string? category)
    {
        var q = db.Medicines.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var searchLower = search.ToLower();
            q = q.Where(m => m.Name.ToLower().Contains(searchLower) || m.GenericName.ToLower().Contains(searchLower));
        }
        if (!string.IsNullOrEmpty(category))
            q = q.Where(m => m.Category == category);

        return await q.OrderBy(m => m.Name).Select(m => new MedicineDto(
            m.Id, m.Name, m.GenericName, m.Category, m.Manufacturer, m.Unit,
            m.HsnCode, m.GstRate, m.IsActive, m.Description,
            m.Batches.Where(b => !b.IsDeleted && b.IsActive && b.ExpiryDate > DateOnly.FromDateTime(DateTime.Today)).Sum(b => (int?)b.CurrentQty) ?? 0
        )).ToListAsync();
    }

    public async Task<MedicineDto?> GetByIdAsync(Guid id)
    {
        var m = await db.Medicines.Include(m => m.Batches).FirstOrDefaultAsync(m => m.Id == id);
        if (m == null) return null;
        return new MedicineDto(m.Id, m.Name, m.GenericName, m.Category, m.Manufacturer,
            m.Unit, m.HsnCode, m.GstRate, m.IsActive, m.Description,
            m.Batches.Where(b => !b.IsDeleted && b.IsActive && b.ExpiryDate > DateOnly.FromDateTime(DateTime.Today)).Sum(b => b.CurrentQty));
    }

    public async Task<MedicineDto> CreateAsync(CreateMedicineDto dto)
    {
        var medicine = new Medicine
        {
            Name = dto.Name, GenericName = dto.GenericName, Category = dto.Category,
            Manufacturer = dto.Manufacturer, Unit = dto.Unit, HsnCode = dto.HsnCode,
            GstRate = dto.GstRate, Description = dto.Description
        };
        db.Medicines.Add(medicine);
        await db.SaveChangesAsync();
        return new MedicineDto(medicine.Id, medicine.Name, medicine.GenericName, medicine.Category,
            medicine.Manufacturer, medicine.Unit, medicine.HsnCode, medicine.GstRate,
            medicine.IsActive, medicine.Description, 0);
    }

    public async Task<MedicineDto?> UpdateAsync(Guid id, UpdateMedicineDto dto)
    {
        var medicine = await db.Medicines.FindAsync(id);
        if (medicine == null) return null;
        medicine.Name = dto.Name; medicine.GenericName = dto.GenericName;
        medicine.Category = dto.Category; medicine.Manufacturer = dto.Manufacturer;
        medicine.Unit = dto.Unit; medicine.HsnCode = dto.HsnCode;
        medicine.GstRate = dto.GstRate; medicine.IsActive = dto.IsActive;
        medicine.Description = dto.Description;
        await db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var medicine = await db.Medicines.FindAsync(id);
        if (medicine == null) return false;
        medicine.IsDeleted = true;
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<List<string>> GetCategoriesAsync() =>
        await db.Medicines.Select(m => m.Category).Distinct().OrderBy(c => c).ToListAsync();
}

public class SupplierService(MediSyncDbContext db) : ISupplierService
{
    public async Task<List<SupplierDto>> GetAllAsync(string? search)
    {
        var q = db.Suppliers.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var searchLower = search.ToLower();
            q = q.Where(s => s.Name.ToLower().Contains(searchLower) || s.ContactPerson.ToLower().Contains(searchLower));
        }
        return await q.OrderBy(s => s.Name).Select(s => new SupplierDto(
            s.Id, s.Name, s.ContactPerson, s.Phone, s.Email, s.Address, s.GstNo, s.IsActive
        )).ToListAsync();
    }

    public async Task<SupplierDto?> GetByIdAsync(Guid id)
    {
        var s = await db.Suppliers.FindAsync(id);
        return s == null ? null : new SupplierDto(s.Id, s.Name, s.ContactPerson, s.Phone, s.Email, s.Address, s.GstNo, s.IsActive);
    }

    public async Task<SupplierDto> CreateAsync(CreateSupplierDto dto)
    {
        var supplier = new Supplier { Name = dto.Name, ContactPerson = dto.ContactPerson, Phone = dto.Phone, Email = dto.Email, Address = dto.Address, GstNo = dto.GstNo };
        db.Suppliers.Add(supplier);
        await db.SaveChangesAsync();
        return new SupplierDto(supplier.Id, supplier.Name, supplier.ContactPerson, supplier.Phone, supplier.Email, supplier.Address, supplier.GstNo, supplier.IsActive);
    }

    public async Task<SupplierDto?> UpdateAsync(Guid id, UpdateSupplierDto dto)
    {
        var s = await db.Suppliers.FindAsync(id);
        if (s == null) return null;
        s.Name = dto.Name; s.ContactPerson = dto.ContactPerson; s.Phone = dto.Phone;
        s.Email = dto.Email; s.Address = dto.Address; s.GstNo = dto.GstNo; s.IsActive = dto.IsActive;
        await db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var s = await db.Suppliers.FindAsync(id);
        if (s == null) return false;
        s.IsDeleted = true;
        await db.SaveChangesAsync();
        return true;
    }
}

public class StockService(MediSyncDbContext db, IHubContext<DashboardHub> hub) : IStockService
{
    private static MedicineBatchDto ToDto(MedicineBatch b) => new(
        b.Id, b.MedicineId, b.Medicine?.Name ?? "",
        b.SupplierId, b.Supplier?.Name,
        b.BatchNo, b.MfgDate, b.ExpiryDate,
        b.PurchasePrice, b.SellingPrice, b.InitialQty, b.CurrentQty, b.IsActive,
        b.ExpiryDate <= DateOnly.FromDateTime(DateTime.Today),
        b.CurrentQty <= 10
    );

    public async Task<List<MedicineBatchDto>> GetBatchesAsync(Guid? medicineId, bool? lowStock, bool? nearExpiry)
    {
        var q = db.MedicineBatches.Include(b => b.Medicine).Include(b => b.Supplier).AsQueryable();
        if (medicineId.HasValue) q = q.Where(b => b.MedicineId == medicineId.Value);
        if (lowStock == true) q = q.Where(b => b.CurrentQty <= 10 && b.CurrentQty > 0);
        if (nearExpiry == true)
        {
            var cutoff = DateOnly.FromDateTime(DateTime.Today.AddDays(60));
            q = q.Where(b => b.ExpiryDate <= cutoff && b.ExpiryDate > DateOnly.FromDateTime(DateTime.Today));
        }
        return (await q.OrderBy(b => b.ExpiryDate).ToListAsync()).Select(ToDto).ToList();
    }

    public async Task<MedicineBatchDto> AddBatchAsync(CreateBatchDto dto)
    {
        var batch = new MedicineBatch
        {
            MedicineId = dto.MedicineId, SupplierId = dto.SupplierId,
            BatchNo = dto.BatchNo, MfgDate = dto.MfgDate, ExpiryDate = dto.ExpiryDate,
            PurchasePrice = dto.PurchasePrice, SellingPrice = dto.SellingPrice,
            InitialQty = dto.InitialQty, CurrentQty = dto.InitialQty
        };
        db.MedicineBatches.Add(batch);
        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return await GetBatchDto(batch.Id);
    }

    public async Task<bool> AdjustStockAsync(CreateStockAdjustmentDto dto)
    {
        var batch = await db.MedicineBatches.FindAsync(dto.BatchId);
        if (batch == null) return false;
        batch.CurrentQty += dto.QuantityChange;
        if (batch.CurrentQty < 0) batch.CurrentQty = 0;
        db.StockAdjustments.Add(new StockAdjustment
        {
            BatchId = dto.BatchId, QuantityChange = dto.QuantityChange,
            Reason = Enum.Parse<AdjustmentReason>(dto.Reason),
            Notes = dto.Notes, AdjustedBy = dto.AdjustedBy
        });
        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return true;
    }

    public async Task<List<MedicineBatchDto>> GetAvailableBatchesAsync(Guid medicineId)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var batches = await db.MedicineBatches
            .Include(b => b.Medicine).Include(b => b.Supplier)
            .Where(b => b.MedicineId == medicineId && b.CurrentQty > 0 && b.ExpiryDate > today && b.IsActive)
            .OrderBy(b => b.ExpiryDate) // FEFO
            .ToListAsync();
        return batches.Select(ToDto).ToList();
    }

    private async Task<MedicineBatchDto> GetBatchDto(Guid id)
    {
        var b = await db.MedicineBatches.Include(x => x.Medicine).Include(x => x.Supplier).FirstAsync(x => x.Id == id);
        return ToDto(b);
    }
}

public class PurchaseService(MediSyncDbContext db, IHubContext<DashboardHub> hub) : IPurchaseService
{
    public async Task<List<PurchaseOrderDto>> GetAllAsync(string? status)
    {
        var q = db.PurchaseOrders.Include(p => p.Supplier).Include(p => p.Items).ThenInclude(i => i.Medicine).AsQueryable();
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<PurchaseOrderStatus>(status, out var s))
            q = q.Where(p => p.Status == s);
        return (await q.OrderByDescending(p => p.OrderDate).ToListAsync()).Select(ToDto).ToList();
    }

    public async Task<PurchaseOrderDto?> GetByIdAsync(Guid id)
    {
        var po = await db.PurchaseOrders.Include(p => p.Supplier).Include(p => p.Items).ThenInclude(i => i.Medicine).FirstOrDefaultAsync(p => p.Id == id);
        return po == null ? null : ToDto(po);
    }

    public async Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto)
    {
        var poNumber = $"PO-{DateTime.UtcNow:yyyyMMddHHmmss}";
        var po = new PurchaseOrder
        {
            PoNumber = poNumber, SupplierId = dto.SupplierId,
            OrderDate = dto.OrderDate, ExpectedDeliveryDate = dto.ExpectedDeliveryDate,
            Notes = dto.Notes, Status = PurchaseOrderStatus.Ordered,
            Items = dto.Items.Select(i => new PurchaseOrderItem
            {
                MedicineId = i.MedicineId, OrderedQty = i.OrderedQty,
                UnitPrice = i.UnitPrice, GstRate = i.GstRate
            }).ToList()
        };
        po.TotalAmount = po.Items.Sum(i => i.OrderedQty * i.UnitPrice);
        db.PurchaseOrders.Add(po);
        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return (await GetByIdAsync(po.Id))!;
    }

    public async Task<PurchaseOrderDto?> ReceiveStockAsync(ReceiveStockDto dto)
    {
        var po = await db.PurchaseOrders.Include(p => p.Items).FirstOrDefaultAsync(p => p.Id == dto.PurchaseOrderId);
        if (po == null) return null;

        foreach (var receive in dto.Items)
        {
            var item = po.Items.FirstOrDefault(i => i.Id == receive.PurchaseOrderItemId);
            if (item == null) continue;
            item.ReceivedQty += receive.ReceivedQty;
            // Auto-create a batch for received goods
            db.MedicineBatches.Add(new MedicineBatch
            {
                MedicineId = item.MedicineId, SupplierId = po.SupplierId,
                BatchNo = receive.BatchNo, MfgDate = receive.MfgDate, ExpiryDate = receive.ExpiryDate,
                PurchasePrice = item.UnitPrice, SellingPrice = item.UnitPrice * 1.2m,
                InitialQty = receive.ReceivedQty, CurrentQty = receive.ReceivedQty
            });
        }

        po.Status = po.Items.All(i => i.ReceivedQty >= i.OrderedQty)
            ? PurchaseOrderStatus.Received
            : PurchaseOrderStatus.PartiallyReceived;

        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return await GetByIdAsync(po.Id);
    }

    public async Task<bool> CancelAsync(Guid id)
    {
        var po = await db.PurchaseOrders.FindAsync(id);
        if (po == null) return false;
        po.Status = PurchaseOrderStatus.Cancelled;
        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return true;
    }

    private static PurchaseOrderDto ToDto(PurchaseOrder p) => new(
        p.Id, p.PoNumber, p.SupplierId, p.Supplier?.Name ?? "",
        p.OrderDate, p.ExpectedDeliveryDate, p.Status.ToString(), p.TotalAmount, p.Notes,
        p.Items.Select(i => new PurchaseOrderItemDto(i.Id, i.MedicineId, i.Medicine?.Name ?? "",
            i.OrderedQty, i.ReceivedQty, i.UnitPrice, i.GstRate)).ToList()
    );
}

public class SaleService(MediSyncDbContext db, IHubContext<DashboardHub> hub) : ISaleService
{
    public async Task<List<SaleInvoiceDto>> GetAllAsync(DateTime? fromDate, DateTime? toDate, string? patientName)
    {
        var q = db.SaleInvoices.Include(s => s.Items).ThenInclude(i => i.Medicine).AsQueryable();
        if (fromDate.HasValue) q = q.Where(s => s.InvoiceDate >= fromDate.Value);
        if (toDate.HasValue) q = q.Where(s => s.InvoiceDate <= toDate.Value);
        if (!string.IsNullOrEmpty(patientName)) q = q.Where(s => s.PatientName != null && s.PatientName.Contains(patientName));
        return (await q.OrderByDescending(s => s.InvoiceDate).ToListAsync()).Select(ToDto).ToList();
    }

    public async Task<SaleInvoiceDto?> GetByIdAsync(Guid id)
    {
        var inv = await db.SaleInvoices.Include(s => s.Items).ThenInclude(i => i.Medicine).FirstOrDefaultAsync(s => s.Id == id);
        return inv == null ? null : ToDto(inv);
    }

    public async Task<SaleInvoiceDto> CreateAsync(CreateSaleInvoiceDto dto)
    {
        var invNumber = $"INV-{DateTime.UtcNow:yyyyMMddHHmmss}";
        var items = new List<SaleInvoiceItem>();

        foreach (var i in dto.Items)
        {
            var medicine = await db.Medicines.FindAsync(i.MedicineId);
            var batch = i.BatchId.HasValue ? await db.MedicineBatches.FindAsync(i.BatchId.Value) : null;

            // Deduct stock
            if (batch != null) batch.CurrentQty -= i.Qty;

            var item = new SaleInvoiceItem
            {
                MedicineId = i.MedicineId, BatchId = i.BatchId,
                MedicineName = medicine?.Name ?? "",
                BatchNo = batch?.BatchNo,
                Qty = i.Qty, UnitPrice = i.UnitPrice,
                DiscountPercent = i.DiscountPercent,
                GstRate = medicine?.GstRate ?? 12m
            };
            items.Add(item);
        }

        var subTotal = items.Sum(i => i.Qty * i.UnitPrice);
        var gstAmount = items.Sum(i => i.Qty * i.UnitPrice * (1 - i.DiscountPercent / 100) * (i.GstRate / 100));

        var invoice = new SaleInvoice
        {
            InvoiceNumber = invNumber, PrescriptionId = dto.PrescriptionId,
            PatientName = dto.PatientName, PatientPhone = dto.PatientPhone, DoctorName = dto.DoctorName,
            SubTotal = subTotal, DiscountAmount = dto.DiscountAmount,
            GstAmount = gstAmount,
            TotalAmount = subTotal - dto.DiscountAmount + gstAmount,
            PaidAmount = dto.PaidAmount,
            PaymentMode = Enum.Parse<PaymentMode>(dto.PaymentMode),
            Status = InvoiceStatus.Paid,
            Notes = dto.Notes, CreatedBy = dto.CreatedBy,
            Items = items
        };

        if (dto.PrescriptionId.HasValue)
        {
            var prescription = await db.Prescriptions.FindAsync(dto.PrescriptionId.Value);
            if (prescription != null)
            {
                prescription.IsDispensed = true;
                prescription.DispensedAt = DateTime.UtcNow;
            }
        }

        db.SaleInvoices.Add(invoice);
        await db.SaveChangesAsync();
        await hub.Clients.All.SendAsync("DashboardUpdated");
        return (await GetByIdAsync(invoice.Id))!;
    }

    public async Task<List<MedicineBatchDto>> CheckAvailabilityAsync(Guid medicineId, int qty)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var batches = await db.MedicineBatches
            .Include(b => b.Medicine).Include(b => b.Supplier)
            .Where(b => b.MedicineId == medicineId && b.CurrentQty >= qty && b.ExpiryDate > today && b.IsActive)
            .OrderBy(b => b.ExpiryDate)
            .ToListAsync();
        return batches.Select(b => new MedicineBatchDto(
            b.Id, b.MedicineId, b.Medicine?.Name ?? "", b.SupplierId, b.Supplier?.Name,
            b.BatchNo, b.MfgDate, b.ExpiryDate, b.PurchasePrice, b.SellingPrice,
            b.InitialQty, b.CurrentQty, b.IsActive,
            b.ExpiryDate <= DateOnly.FromDateTime(DateTime.Today), b.CurrentQty <= 10
        )).ToList();
    }

    private static SaleInvoiceDto ToDto(SaleInvoice s) => new(
        s.Id, s.InvoiceNumber, s.InvoiceDate, s.PrescriptionId,
        s.PatientName, s.PatientPhone, s.DoctorName,
        s.SubTotal, s.DiscountAmount, s.GstAmount, s.TotalAmount, s.PaidAmount, s.TotalAmount - s.PaidAmount,
        s.Status.ToString(), s.PaymentMode.ToString(), s.Notes, s.CreatedBy,
        s.Items.Select(i => new SaleInvoiceItemDto(i.Id, i.MedicineId, i.MedicineName,
            i.BatchId, i.BatchNo, i.Qty, i.UnitPrice, i.DiscountPercent, i.GstRate,
            i.Qty * i.UnitPrice * (1 - i.DiscountPercent / 100))).ToList()
    );
}

public class PharmDashboardService(MediSyncDbContext db) : IPharmDashboardService
{
    public async Task<PharmDashboardDto> GetDashboardAsync()
    {
        var today = DateTime.UtcNow.Date;
        var todayOnly = DateOnly.FromDateTime(today);
        var expiryWarning = todayOnly.AddDays(60);

        var todaySales = await db.SaleInvoices.Where(s => s.InvoiceDate.Date == today).SumAsync(s => s.TotalAmount);
        var todayInvoices = await db.SaleInvoices.CountAsync(s => s.InvoiceDate.Date == today);
        var totalMedicines = await db.Medicines.CountAsync();
        var lowStockCount = await db.MedicineBatches.CountAsync(b => b.CurrentQty <= 10 && b.CurrentQty > 0 && b.IsActive);
        var outOfStockCount = await db.MedicineBatches.CountAsync(b => b.CurrentQty == 0 && b.IsActive);
        var expiringCount = await db.MedicineBatches.CountAsync(b => b.ExpiryDate <= expiryWarning && b.ExpiryDate > todayOnly && b.IsActive);

        var rawMonthlySales = await db.SaleInvoices
            .Where(s => s.InvoiceDate >= DateTime.UtcNow.AddMonths(-6))
            .GroupBy(s => new { s.InvoiceDate.Year, s.InvoiceDate.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Total = g.Sum(s => s.TotalAmount) })
            .ToListAsync();

        var monthlySales = rawMonthlySales
            .Select(g => new MonthlySaleDto($"{g.Year}-{g.Month:D2}", g.Total))
            .OrderBy(m => m.Month)
            .ToList();

        var lowStockAlerts = await db.MedicineBatches
            .Include(b => b.Medicine)
            .Where(b => b.CurrentQty <= 10 && b.CurrentQty > 0 && b.IsActive)
            .Select(b => new LowStockAlertDto(b.Medicine.Name, b.BatchNo, b.CurrentQty))
            .Take(10).ToListAsync();

        var expiryAlerts = await db.MedicineBatches
            .Include(b => b.Medicine)
            .Where(b => b.ExpiryDate <= expiryWarning && b.ExpiryDate > todayOnly && b.IsActive)
            .OrderBy(b => b.ExpiryDate)
            .Select(b => new ExpiryAlertDto(b.Medicine.Name, b.BatchNo, b.ExpiryDate,
                (int)(b.ExpiryDate.ToDateTime(TimeOnly.MinValue) - DateTime.Today).TotalDays))
            .Take(10).ToListAsync();

        return new PharmDashboardDto(todaySales, todayInvoices, totalMedicines,
            lowStockCount, expiringCount, outOfStockCount, monthlySales, lowStockAlerts, expiryAlerts);
    }
}
