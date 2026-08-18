using AutoMapper;
using MediSync.API.DTOs.NexCare;
using MediSync.API.Models.NexCare;

namespace MediSync.API.Mapping;

public class NexCareMappingProfile : Profile
{
    public NexCareMappingProfile()
    {
        // Patient
        CreateMap<Patient, PatientDto>()
            .ForMember(d => d.FullName, o => o.MapFrom(s => $"{s.FirstName} {s.LastName}"))
            .ForMember(d => d.Age, o => o.MapFrom(s => s.Age))
            .ForMember(d => d.Gender, o => o.MapFrom(s => s.Gender.ToString()))
            .ForMember(d => d.BloodGroup, o => o.MapFrom(s => s.BloodGroup.HasValue ? s.BloodGroup.ToString() : null));

        CreateMap<CreatePatientDto, Patient>();
        CreateMap<UpdatePatientDto, Patient>();

        // Department
        CreateMap<Department, DepartmentDto>()
            .ForMember(d => d.DoctorCount, o => o.MapFrom(s => s.Doctors.Count(d => !d.IsDeleted)));
        CreateMap<CreateDepartmentDto, Department>();

        // Doctor
        CreateMap<Doctor, DoctorDto>()
            .ForMember(d => d.FullName, o => o.MapFrom(s => $"Dr. {s.FirstName} {s.LastName}"))
            .ForMember(d => d.DepartmentName, o => o.MapFrom(s => s.Department != null ? s.Department.Name : null));
        CreateMap<CreateDoctorDto, Doctor>();
        CreateMap<UpdateDoctorDto, Doctor>();

        // Appointment
        CreateMap<Appointment, AppointmentDto>()
            .ForMember(d => d.PatientName, o => o.MapFrom(s => s.Patient != null ? $"{s.Patient.FirstName} {s.Patient.LastName}" : ""))
            .ForMember(d => d.PatientCode, o => o.MapFrom(s => s.Patient != null ? s.Patient.PatientCode : ""))
            .ForMember(d => d.DoctorName, o => o.MapFrom(s => s.Doctor != null ? $"Dr. {s.Doctor.FirstName} {s.Doctor.LastName}" : ""))
            .ForMember(d => d.DepartmentName, o => o.MapFrom(s => s.Doctor != null && s.Doctor.Department != null ? s.Doctor.Department.Name : ""))
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()));
        CreateMap<CreateAppointmentDto, Appointment>();

        // EMR
        CreateMap<EMRRecord, EMRRecordDto>()
            .ForMember(d => d.PatientName, o => o.MapFrom(s => s.Patient != null ? $"{s.Patient.FirstName} {s.Patient.LastName}" : ""))
            .ForMember(d => d.DoctorName, o => o.MapFrom(s => s.Doctor != null ? $"Dr. {s.Doctor.FirstName} {s.Doctor.LastName}" : ""));
        CreateMap<CreateEMRRecordDto, EMRRecord>();

        // Prescription
        CreateMap<Prescription, PrescriptionDto>()
            .ForMember(d => d.PatientName, o => o.MapFrom(s => s.Patient != null ? $"{s.Patient.FirstName} {s.Patient.LastName}" : ""))
            .ForMember(d => d.DoctorName, o => o.MapFrom(s => s.Doctor != null ? $"Dr. {s.Doctor.FirstName} {s.Doctor.LastName}" : ""));
        CreateMap<PrescriptionItem, PrescriptionItemDto>();
        CreateMap<CreatePrescriptionDto, Prescription>();
        CreateMap<CreatePrescriptionItemDto, PrescriptionItem>();

        // Bill
        CreateMap<Bill, BillDto>()
            .ForMember(d => d.PatientName, o => o.MapFrom(s => s.Patient != null ? $"{s.Patient.FirstName} {s.Patient.LastName}" : ""))
            .ForMember(d => d.BalanceAmount, o => o.MapFrom(s => s.TotalAmount - s.PaidAmount))
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()));
        CreateMap<BillItem, BillItemDto>()
            .ForMember(d => d.Amount, o => o.MapFrom(s => (s.UnitPrice * s.Quantity) - s.Discount));
        CreateMap<BillPayment, BillPaymentDto>()
            .ForMember(d => d.PaymentMethod, o => o.MapFrom(s => s.PaymentMethod.ToString()));
        CreateMap<CreateBillDto, Bill>();
        CreateMap<CreateBillItemDto, BillItem>();

        // Lab
        CreateMap<LabOrder, LabOrderDto>()
            .ForMember(d => d.PatientName, o => o.MapFrom(s => s.Patient != null ? $"{s.Patient.FirstName} {s.Patient.LastName}" : ""))
            .ForMember(d => d.DoctorName, o => o.MapFrom(s => s.Doctor != null ? $"Dr. {s.Doctor.FirstName} {s.Doctor.LastName}" : ""))
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()));
        CreateMap<LabOrderTest, LabOrderTestDto>();
        CreateMap<LabReport, LabReportDto>();
        CreateMap<CreateLabOrderDto, LabOrder>();
        CreateMap<CreateLabTestDto, LabOrderTest>();

        // Staff
        CreateMap<Staff, StaffDto>()
            .ForMember(d => d.FullName, o => o.MapFrom(s => $"{s.FirstName} {s.LastName}"))
            .ForMember(d => d.DepartmentName, o => o.MapFrom(s => s.Department != null ? s.Department.Name : null))
            .ForMember(d => d.Shift, o => o.MapFrom(s => s.Shift.ToString()));
        CreateMap<CreateStaffDto, Staff>();
    }
}
