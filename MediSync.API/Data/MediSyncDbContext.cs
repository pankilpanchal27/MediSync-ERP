using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MediSync.API.Models.Auth;
using MediSync.API.Models.NexCare;

namespace MediSync.API.Data;

public class MediSyncDbContext : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
{
    public MediSyncDbContext(DbContextOptions<MediSyncDbContext> options) : base(options) { }

    // ─── NexCare ────────────────────────────────────────────
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Doctor> Doctors => Set<Doctor>();
    public DbSet<DoctorSchedule> DoctorSchedules => Set<DoctorSchedule>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<EMRRecord> EMRRecords => Set<EMRRecord>();
    public DbSet<Prescription> Prescriptions => Set<Prescription>();
    public DbSet<PrescriptionItem> PrescriptionItems => Set<PrescriptionItem>();
    public DbSet<Bill> Bills => Set<Bill>();
    public DbSet<BillItem> BillItems => Set<BillItem>();
    public DbSet<BillPayment> BillPayments => Set<BillPayment>();
    public DbSet<LabOrder> LabOrders => Set<LabOrder>();
    public DbSet<LabOrderTest> LabOrderTests => Set<LabOrderTest>();
    public DbSet<LabReport> LabReports => Set<LabReport>();
    public DbSet<Staff> Staff => Set<Staff>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Rename Identity tables to snake_case
        builder.Entity<ApplicationUser>().ToTable("users");
        builder.Entity<IdentityRole<Guid>>().ToTable("roles");
        builder.Entity<IdentityUserRole<Guid>>().ToTable("user_roles");
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("user_claims");
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("user_logins");
        builder.Entity<IdentityUserToken<Guid>>().ToTable("user_tokens");
        builder.Entity<IdentityRoleClaim<Guid>>().ToTable("role_claims");

        // ─── Global query filter: soft delete ─────────────────
        builder.Entity<Patient>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Doctor>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Department>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Appointment>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<EMRRecord>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Prescription>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<PrescriptionItem>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Bill>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<BillItem>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<BillPayment>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<LabOrder>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<LabOrderTest>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<LabReport>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Staff>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<DoctorSchedule>().HasQueryFilter(e => !e.IsDeleted);

        // ─── Patient ──────────────────────────────────────────
        builder.Entity<Patient>(e =>
        {
            e.HasKey(p => p.Id);
            e.Property(p => p.PatientCode).IsRequired().HasMaxLength(20);
            e.Property(p => p.FirstName).IsRequired().HasMaxLength(100);
            e.Property(p => p.LastName).IsRequired().HasMaxLength(100);
            e.HasIndex(p => p.PatientCode).IsUnique();
        });

        // ─── Doctor ───────────────────────────────────────────
        builder.Entity<Doctor>(e =>
        {
            e.HasKey(d => d.Id);
            e.Property(d => d.DoctorCode).IsRequired().HasMaxLength(20);
            e.HasIndex(d => d.DoctorCode).IsUnique();
            e.HasOne(d => d.Department)
             .WithMany(dep => dep.Doctors)
             .HasForeignKey(d => d.DepartmentId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ─── Appointment ──────────────────────────────────────
        builder.Entity<Appointment>(e =>
        {
            e.HasOne(a => a.Patient)
             .WithMany(p => p.Appointments)
             .HasForeignKey(a => a.PatientId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(a => a.Doctor)
             .WithMany(d => d.Appointments)
             .HasForeignKey(a => a.DoctorId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ─── EMR ──────────────────────────────────────────────
        builder.Entity<EMRRecord>(e =>
        {
            e.HasOne(emr => emr.Patient)
             .WithMany(p => p.EMRRecords)
             .HasForeignKey(emr => emr.PatientId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(emr => emr.Doctor)
             .WithMany(d => d.EMRRecords)
             .HasForeignKey(emr => emr.DoctorId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(emr => emr.Appointment)
             .WithOne(a => a.EMRRecord)
             .HasForeignKey<EMRRecord>(emr => emr.AppointmentId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(emr => emr.Prescription)
             .WithOne(p => p.EMRRecord)
             .HasForeignKey<Prescription>(p => p.EMRRecordId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ─── Billing ──────────────────────────────────────────
        builder.Entity<Bill>(e =>
        {
            e.HasKey(b => b.Id);
            e.Property(b => b.BillNumber).IsRequired().HasMaxLength(30);
            e.HasIndex(b => b.BillNumber).IsUnique();
            e.Property(b => b.TotalAmount).HasPrecision(18, 2);
            e.Property(b => b.PaidAmount).HasPrecision(18, 2);
            e.Property(b => b.SubTotal).HasPrecision(18, 2);
            e.Property(b => b.Discount).HasPrecision(18, 2);
            e.Property(b => b.TaxAmount).HasPrecision(18, 2);
            e.Ignore(b => b.BalanceAmount);

            e.HasOne(b => b.Patient)
             .WithMany(p => p.Bills)
             .HasForeignKey(b => b.PatientId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<BillItem>(e =>
        {
            e.Property(b => b.UnitPrice).HasPrecision(18, 2);
            e.Property(b => b.Discount).HasPrecision(18, 2);
            e.Ignore(b => b.Amount);
        });

        builder.Entity<BillPayment>(e =>
        {
            e.Property(b => b.Amount).HasPrecision(18, 2);
        });

        // ─── Lab ──────────────────────────────────────────────
        builder.Entity<LabOrder>(e =>
        {
            e.HasIndex(l => l.OrderNumber).IsUnique();
            e.HasOne(l => l.Report)
             .WithOne(r => r.LabOrder)
             .HasForeignKey<LabReport>(r => r.LabOrderId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ─── Ignored computed props ───────────────────────────
        builder.Entity<Doctor>().Ignore(d => d.FullName);
        builder.Entity<Patient>().Ignore(p => p.FullName).Ignore(p => p.Age);
        builder.Entity<Staff>().Ignore(s => s.FullName);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        // Auto-update UpdatedAt
        foreach (var entry in ChangeTracker.Entries())
        {
            if (entry.Entity is Models.Common.BaseEntity entity)
            {
                if (entry.State == Microsoft.EntityFrameworkCore.EntityState.Modified)
                    entity.UpdatedAt = DateTime.UtcNow;
            }
        }
        return await base.SaveChangesAsync(ct);
    }
}
