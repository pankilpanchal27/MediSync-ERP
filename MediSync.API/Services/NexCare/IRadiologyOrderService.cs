using MediSync.API.Models.Common;
using MediSync.API.DTOs.NexCare;

namespace MediSync.API.Services.NexCare;

public interface IRadiologyOrderService
{
    Task<PagedResult<RadiologyOrderDto>> GetAllAsync(int page, int pageSize, string? status = null, Guid? patientId = null, string? search = null, Guid? doctorId = null);
    Task<RadiologyOrderDto?> GetByIdAsync(Guid id);
    Task<RadiologyOrderDto> CreateAsync(CreateRadiologyOrderDto dto);
    Task<RadiologyOrderDto> UpdateStatusAsync(Guid id, string status);
    Task<RadiologyOrderDto> UpdatePaymentAsync(Guid id, bool isPaid);
    Task<RadiologyReportDto> AddReportAsync(Guid orderId, CreateRadiologyReportDto dto, Guid userId);
    Task<List<RadiologyOrderDto>> GetByPatientAsync(Guid patientId);
}
