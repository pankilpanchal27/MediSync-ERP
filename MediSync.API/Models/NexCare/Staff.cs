using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public enum StaffShift { Morning, Afternoon, Night, Rotating }

public class Staff : BaseEntity
{
    public Guid? UserId { get; set; }
    public Guid DepartmentId { get; set; }
    public string StaffCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{FirstName} {LastName}";
    public string Designation { get; set; } = string.Empty;
    public string? Qualification { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public DateTime JoiningDate { get; set; }
    public StaffShift Shift { get; set; } = StaffShift.Morning;
    public decimal? Salary { get; set; }
    public bool IsActive { get; set; } = true;
    public string? ProfilePicture { get; set; }

    // Navigation
    public Department? Department { get; set; }
}
