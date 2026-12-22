using AutoMapper;
using MediSync.API.Data;
using MediSync.API.Models.Common;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;
using Microsoft.EntityFrameworkCore;

namespace MediSync.API.Services.NexCare;

public class RadiologyOrderService : IRadiologyOrderService
{
    private readonly MediSyncDbContext _db;
    private readonly IMapper _mapper;

    public RadiologyOrderService(MediSyncDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<PagedResult<RadiologyOrderDto>> GetAllAsync(int page, int pageSize, string? status = null, Guid? patientId = null, string? search = null, Guid? doctorId = null)
    {
        var query = _db.RadiologyOrders
            .Include(r => r.Patient)
            .Include(r => r.Doctor)
            .Include(r => r.Scans)
            .Include(r => r.Report)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<RadiologyOrderStatus>(status, out var parsedStatus))
        {
            query = query.Where(r => r.Status == parsedStatus);
        }

        if (patientId.HasValue)
        {
            query = query.Where(r => r.PatientId == patientId.Value);
        }

        if (doctorId.HasValue)
        {
            query = query.Where(r => r.DoctorId == doctorId.Value);
        }

        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            query = query.Where(r => r.OrderNumber.ToLower().Contains(s) || 
                                     (r.Patient != null && (r.Patient.FirstName + " " + r.Patient.LastName).ToLower().Contains(s)));
        }

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(r => r.OrderDate)
                               .Skip((page - 1) * pageSize)
                               .Take(pageSize)
                               .ToListAsync();

        return new PagedResult<RadiologyOrderDto>
        {
            Items = _mapper.Map<List<RadiologyOrderDto>>(items),
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<RadiologyOrderDto?> GetByIdAsync(Guid id)
    {
        var order = await _db.RadiologyOrders
            .Include(r => r.Patient)
            .Include(r => r.Doctor)
            .Include(r => r.Scans)
            .Include(r => r.Report)
            .FirstOrDefaultAsync(r => r.Id == id);
        
        return order == null ? null : _mapper.Map<RadiologyOrderDto>(order);
    }

    public async Task<RadiologyOrderDto> CreateAsync(CreateRadiologyOrderDto dto)
    {
        var order = _mapper.Map<RadiologyOrder>(dto);
        var now = DateTime.Now;
        order.OrderNumber = "RAD-" + now.ToString("yyyyMMddHHmmss");
        order.OrderDate = now;
        order.Status = RadiologyOrderStatus.Ordered;
        order.TotalFee = dto.Scans.Sum(s => s.Price);
        
        _db.RadiologyOrders.Add(order);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(order.Id) ?? throw new Exception("Error retrieving created order");
    }

    public async Task<RadiologyOrderDto> UpdateStatusAsync(Guid id, string status)
    {
        var order = await _db.RadiologyOrders.FindAsync(id);
        if (order == null) throw new KeyNotFoundException("Radiology Order not found");

        if (Enum.TryParse<RadiologyOrderStatus>(status, out var parsedStatus))
        {
            order.Status = parsedStatus;
            if (parsedStatus == RadiologyOrderStatus.ScanCompleted || parsedStatus == RadiologyOrderStatus.Completed)
            {
                order.ScanCompletedAt = DateTime.UtcNow;
            }
            await _db.SaveChangesAsync();
        }
        else
        {
            throw new ArgumentException("Invalid status");
        }

        return await GetByIdAsync(id) ?? throw new Exception("Error retrieving updated order");
    }

    public async Task<RadiologyOrderDto> UpdatePaymentAsync(Guid id, bool isPaid)
    {
        var order = await _db.RadiologyOrders.FindAsync(id);
        if (order == null) throw new KeyNotFoundException("Radiology Order not found");

        order.IsPaid = isPaid;
        await _db.SaveChangesAsync();

        return await GetByIdAsync(id) ?? throw new Exception("Error retrieving updated order");
    }

    public async Task<RadiologyReportDto> AddReportAsync(Guid orderId, CreateRadiologyReportDto dto, Guid userId)
    {
        var order = await _db.RadiologyOrders.Include(r => r.Report).FirstOrDefaultAsync(r => r.Id == orderId);
        if (order == null) throw new KeyNotFoundException("Radiology Order not found");

        if (order.Report != null)
        {
            _db.RadiologyReports.Remove(order.Report);
        }

        var report = _mapper.Map<RadiologyReport>(dto);
        report.RadiologyOrderId = orderId;
        report.ScannedAt = DateTime.UtcNow;
        report.ScannedByUserId = userId;

        _db.RadiologyReports.Add(report);
        order.Status = RadiologyOrderStatus.Completed;
        
        await _db.SaveChangesAsync();
        return _mapper.Map<RadiologyReportDto>(report);
    }

    public async Task<List<RadiologyOrderDto>> GetByPatientAsync(Guid patientId)
    {
        var items = await _db.RadiologyOrders
            .Include(r => r.Patient)
            .Include(r => r.Doctor)
            .Include(r => r.Scans)
            .Include(r => r.Report)
            .Where(r => r.PatientId == patientId)
            .OrderByDescending(r => r.OrderDate)
            .ToListAsync();
            
        return _mapper.Map<List<RadiologyOrderDto>>(items);
    }
}
