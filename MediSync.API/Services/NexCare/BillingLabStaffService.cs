using Microsoft.EntityFrameworkCore;
using AutoMapper;
using MediSync.API.Data;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.Common;

namespace MediSync.API.Services.NexCare;

// ─── Billing Service ───────────────────────────────────────
public interface IBillingService
{
    Task<PagedResult<BillDto>> GetAllAsync(int page, int pageSize, Guid? patientId, BillStatus? status);
    Task<BillDto?> GetByIdAsync(Guid id);
    Task<BillDto> CreateAsync(CreateBillDto dto, Guid generatedByUserId);
    Task<BillDto> AddPaymentAsync(AddPaymentDto dto, Guid collectedByUserId);
    Task<BillDto> CancelAsync(Guid id);
    Task<decimal> GetTodayRevenueAsync();
    Task<decimal> GetMonthlyRevenueAsync(int year, int month);
}

public class BillingService : IBillingService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public BillingService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<Bill> BaseQuery() =>
        _db.Bills.Include(b => b.Patient).Include(b => b.Items).Include(b => b.Payments);

    public async Task<PagedResult<BillDto>> GetAllAsync(int page, int pageSize, Guid? patientId, BillStatus? status)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(b => b.PatientId == patientId.Value);
        if (status.HasValue) query = query.Where(b => b.Status == status.Value);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(b => b.BillDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<BillDto> { Items = _mapper.Map<List<BillDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<BillDto?> GetByIdAsync(Guid id)
    {
        var bill = await BaseQuery().FirstOrDefaultAsync(b => b.Id == id);
        return bill == null ? null : _mapper.Map<BillDto>(bill);
    }

    public async Task<BillDto> CreateAsync(CreateBillDto dto, Guid generatedByUserId)
    {
        var bill = _mapper.Map<Bill>(dto);
        bill.BillNumber = await GenerateBillNumberAsync();
        bill.SubTotal = dto.Items.Sum(i => i.UnitPrice * i.Quantity - i.Discount);
        bill.TotalAmount = bill.SubTotal - dto.Discount + dto.TaxAmount;
        bill.GeneratedByUserId = generatedByUserId;
        bill.Status = BillStatus.Pending;

        _db.Bills.Add(bill);
        await _db.SaveChangesAsync();
        return _mapper.Map<BillDto>(await BaseQuery().FirstAsync(b => b.Id == bill.Id));
    }

    public async Task<BillDto> AddPaymentAsync(AddPaymentDto dto, Guid collectedByUserId)
    {
        var bill = await BaseQuery().FirstOrDefaultAsync(b => b.Id == dto.BillId)
            ?? throw new KeyNotFoundException($"Bill {dto.BillId} not found.");

        if (bill.Status == BillStatus.Paid)
            throw new InvalidOperationException("Bill is already fully paid.");

        if (dto.Amount > (bill.TotalAmount - bill.PaidAmount))
            throw new ArgumentException("Payment amount exceeds the balance amount.");

        var payment = new BillPayment
        {
            BillId = bill.Id,
            Amount = dto.Amount,
            PaymentMethod = dto.PaymentMethod,
            TransactionReference = dto.TransactionReference,
            CollectedByUserId = collectedByUserId
        };

        bill.PaidAmount += dto.Amount;
        bill.Status = bill.PaidAmount >= bill.TotalAmount
            ? BillStatus.Paid
            : BillStatus.PartiallyPaid;

        _db.BillPayments.Add(payment);
        await _db.SaveChangesAsync();
        return _mapper.Map<BillDto>(await BaseQuery().FirstAsync(b => b.Id == bill.Id));
    }

    public async Task<BillDto> CancelAsync(Guid id)
    {
        var bill = await _db.Bills.FindAsync(id) ?? throw new KeyNotFoundException($"Bill {id} not found.");
        bill.Status = BillStatus.Cancelled;
        await _db.SaveChangesAsync();
        return _mapper.Map<BillDto>(await BaseQuery().FirstAsync(b => b.Id == id));
    }

    public async Task<decimal> GetTodayRevenueAsync()
    {
        var today = DateTime.UtcNow.Date;
        return await _db.BillPayments
            .Where(p => p.PaymentDate.Date == today)
            .SumAsync(p => p.Amount);
    }

    public async Task<decimal> GetMonthlyRevenueAsync(int year, int month)
    {
        return await _db.BillPayments
            .Where(p => p.PaymentDate.Year == year && p.PaymentDate.Month == month)
            .SumAsync(p => p.Amount);
    }

    private async Task<string> GenerateBillNumberAsync()
    {
        var count = await _db.Bills.IgnoreQueryFilters().CountAsync();
        return $"BILL{DateTime.UtcNow.Year}{(count + 1):D6}";
    }
}

// ─── Lab Service ───────────────────────────────────────────
public interface ILabService
{
    Task<PagedResult<LabOrderDto>> GetAllAsync(int page, int pageSize, Guid? patientId, LabOrderStatus? status);
    Task<LabOrderDto?> GetByIdAsync(Guid id);
    Task<LabOrderDto> CreateAsync(CreateLabOrderDto dto);
    Task<LabOrderDto> UpdateStatusAsync(Guid id, LabOrderStatus status);
    Task<LabOrderDto> AddReportAsync(CreateLabReportDto dto);
}

public class LabService : ILabService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public LabService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<LabOrder> BaseQuery() =>
        _db.LabOrders.Include(l => l.Patient).Include(l => l.Doctor).Include(l => l.Tests).Include(l => l.Report);

    public async Task<PagedResult<LabOrderDto>> GetAllAsync(int page, int pageSize, Guid? patientId, LabOrderStatus? status)
    {
        var query = BaseQuery();
        if (patientId.HasValue) query = query.Where(l => l.PatientId == patientId.Value);
        if (status.HasValue) query = query.Where(l => l.Status == status.Value);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(l => l.OrderDate).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<LabOrderDto> { Items = _mapper.Map<List<LabOrderDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<LabOrderDto?> GetByIdAsync(Guid id)
    {
        var order = await BaseQuery().FirstOrDefaultAsync(l => l.Id == id);
        return order == null ? null : _mapper.Map<LabOrderDto>(order);
    }

    public async Task<LabOrderDto> CreateAsync(CreateLabOrderDto dto)
    {
        var order = _mapper.Map<LabOrder>(dto);
        order.OrderNumber = await GenerateOrderNumberAsync();
        _db.LabOrders.Add(order);
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == order.Id));
    }

    public async Task<LabOrderDto> UpdateStatusAsync(Guid id, LabOrderStatus status)
    {
        var order = await _db.LabOrders.FindAsync(id) ?? throw new KeyNotFoundException($"Lab order {id} not found.");
        order.Status = status;
        if (status == LabOrderStatus.SampleCollected) order.SampleCollectedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == id));
    }

    public async Task<LabOrderDto> AddReportAsync(CreateLabReportDto dto)
    {
        var order = await BaseQuery().FirstOrDefaultAsync(l => l.Id == dto.LabOrderId)
            ?? throw new KeyNotFoundException($"Lab order {dto.LabOrderId} not found.");

        if (order.Report != null)
            throw new InvalidOperationException("A report already exists for this lab order.");

        var report = new LabReport
        {
            LabOrderId = dto.LabOrderId,
            Result = dto.Result,
            Interpretation = dto.Interpretation,
            IsAbnormal = dto.IsAbnormal,
            Remarks = dto.Remarks,
            TestedAt = DateTime.UtcNow
        };

        order.Status = LabOrderStatus.Completed;
        _db.LabReports.Add(report);
        await _db.SaveChangesAsync();
        return _mapper.Map<LabOrderDto>(await BaseQuery().FirstAsync(l => l.Id == dto.LabOrderId));
    }

    private async Task<string> GenerateOrderNumberAsync()
    {
        var count = await _db.LabOrders.IgnoreQueryFilters().CountAsync();
        return $"LAB{DateTime.UtcNow.Year}{(count + 1):D5}";
    }
}

// ─── Staff Service ─────────────────────────────────────────
public interface IStaffService
{
    Task<PagedResult<StaffDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId);
    Task<StaffDto?> GetByIdAsync(Guid id);
    Task<StaffDto> CreateAsync(CreateStaffDto dto);
    Task<StaffDto> UpdateAsync(Guid id, CreateStaffDto dto);
    Task DeleteAsync(Guid id);
}

public class StaffService : IStaffService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public StaffService(MediSyncDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    private IQueryable<Staff> BaseQuery() => _db.Staff.Include(s => s.Department);

    public async Task<PagedResult<StaffDto>> GetAllAsync(int page, int pageSize, string? search, Guid? departmentId)
    {
        var query = BaseQuery();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(s => s.FirstName.Contains(search) || s.LastName.Contains(search) || s.Designation.Contains(search));
        if (departmentId.HasValue)
            query = query.Where(s => s.DepartmentId == departmentId.Value);

        var total = await query.CountAsync();
        var items = await query.OrderBy(s => s.FirstName).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<StaffDto> { Items = _mapper.Map<List<StaffDto>>(items), TotalCount = total, Page = page, PageSize = pageSize };
    }

    public async Task<StaffDto?> GetByIdAsync(Guid id)
    {
        var staff = await BaseQuery().FirstOrDefaultAsync(s => s.Id == id);
        return staff == null ? null : _mapper.Map<StaffDto>(staff);
    }

    public async Task<StaffDto> CreateAsync(CreateStaffDto dto)
    {
        var staff = _mapper.Map<Staff>(dto);
        staff.StaffCode = await GenerateStaffCodeAsync();
        _db.Staff.Add(staff);
        await _db.SaveChangesAsync();
        return _mapper.Map<StaffDto>(await BaseQuery().FirstAsync(s => s.Id == staff.Id));
    }

    public async Task<StaffDto> UpdateAsync(Guid id, CreateStaffDto dto)
    {
        var staff = await _db.Staff.FindAsync(id) ?? throw new KeyNotFoundException($"Staff {id} not found.");
        _mapper.Map(dto, staff);
        await _db.SaveChangesAsync();
        return _mapper.Map<StaffDto>(await BaseQuery().FirstAsync(s => s.Id == id));
    }

    public async Task DeleteAsync(Guid id)
    {
        var staff = await _db.Staff.FindAsync(id) ?? throw new KeyNotFoundException($"Staff {id} not found.");
        staff.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    private async Task<string> GenerateStaffCodeAsync()
    {
        var count = await _db.Staff.IgnoreQueryFilters().CountAsync();
        return $"STF{(count + 1):D4}";
    }
}
