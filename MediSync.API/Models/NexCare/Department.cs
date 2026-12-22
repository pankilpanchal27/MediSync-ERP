using MediSync.API.Models.Common;

namespace MediSync.API.Models.NexCare;

public class Department : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Location { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsLoginEnabled { get; set; } = false;
    public string? SystemRole { get; set; }

    // Navigation
    public ICollection<Doctor> Doctors { get; set; } = new List<Doctor>();
    public ICollection<Staff> Staff { get; set; } = new List<Staff>();
}
