using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MediSync.API.Models.Auth;
using MediSync.API.Models.NexCare;
using MediSync.API.Models.PharmCare;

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
    public DbSet<LabOrder> LabOrders => Set<LabOrder>();
    public DbSet<LabOrderTest> LabOrderTests => Set<LabOrderTest>();
    public DbSet<LabReport> LabReports => Set<LabReport>();
    public DbSet<Staff> Staff => Set<Staff>();
    public DbSet<RadiologyOrder> RadiologyOrders => Set<RadiologyOrder>();
    public DbSet<RadiologyOrderScan> RadiologyOrderScans => Set<RadiologyOrderScan>();
    public DbSet<RadiologyReport> RadiologyReports => Set<RadiologyReport>();

    // ─── PharmCare ──────────────────────────────────────────
    public DbSet<Medicine> Medicines => Set<Medicine>();
    public DbSet<Supplier> Suppliers => Set<Supplier>();
    public DbSet<MedicineBatch> MedicineBatches => Set<MedicineBatch>();
    public DbSet<PurchaseOrder> PurchaseOrders => Set<PurchaseOrder>();
    public DbSet<PurchaseOrderItem> PurchaseOrderItems => Set<PurchaseOrderItem>();
    public DbSet<SaleInvoice> SaleInvoices => Set<SaleInvoice>();
    public DbSet<SaleInvoiceItem> SaleInvoiceItems => Set<SaleInvoiceItem>();
    public DbSet<StockAdjustment> StockAdjustments => Set<StockAdjustment>();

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

        builder.Entity<LabOrder>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<LabOrderTest>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<LabReport>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Staff>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<DoctorSchedule>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<RadiologyOrder>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<RadiologyOrderScan>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<RadiologyReport>().HasQueryFilter(e => !e.IsDeleted);

        // ─── PharmCare soft delete filters ────────────────────
        builder.Entity<Medicine>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<Supplier>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<MedicineBatch>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<PurchaseOrder>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<PurchaseOrderItem>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<SaleInvoice>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<SaleInvoiceItem>().HasQueryFilter(e => !e.IsDeleted);
        builder.Entity<StockAdjustment>().HasQueryFilter(e => !e.IsDeleted);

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

        // Billing removed per architectural change
        
        builder.Entity<Appointment>(e =>
        {
            e.Property(a => a.ConsultationFee).HasPrecision(18, 2);
        });

        // ─── Lab ──────────────────────────────────────────────
        builder.Entity<LabOrder>(e =>
        {
            e.HasIndex(l => l.OrderNumber).IsUnique();
            e.Property(l => l.TotalFee).HasPrecision(18, 2);
            e.HasOne(l => l.Report)
             .WithOne(r => r.LabOrder)
             .HasForeignKey<LabReport>(r => r.LabOrderId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ─── Radiology ────────────────────────────────────────
        builder.Entity<RadiologyOrder>(e =>
        {
            e.HasIndex(r => r.OrderNumber).IsUnique();
            e.Property(r => r.TotalFee).HasPrecision(18, 2);
            e.HasOne(r => r.Report)
             .WithOne(rep => rep.RadiologyOrder)
             .HasForeignKey<RadiologyReport>(rep => rep.RadiologyOrderId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ─── Ignored computed props ───────────────────────────
        builder.Entity<Doctor>().Ignore(d => d.FullName);
        builder.Entity<Patient>().Ignore(p => p.FullName).Ignore(p => p.Age);
        builder.Entity<Staff>().Ignore(s => s.FullName);

        // ─── PharmCare configurations ─────────────────────────
        builder.Entity<Medicine>(e =>
        {
            e.Property(m => m.GstRate).HasPrecision(5, 2);
            e.HasIndex(m => m.Name);
        });

        builder.Entity<MedicineBatch>(e =>
        {
            e.Property(b => b.PurchasePrice).HasPrecision(18, 2);
            e.Property(b => b.SellingPrice).HasPrecision(18, 2);
            e.HasOne(b => b.Medicine)
             .WithMany(m => m.Batches)
             .HasForeignKey(b => b.MedicineId)
             .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(b => b.Supplier)
             .WithMany(s => s.Batches)
             .HasForeignKey(b => b.SupplierId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<PurchaseOrder>(e =>
        {
            e.Property(p => p.TotalAmount).HasPrecision(18, 2);
            e.HasIndex(p => p.PoNumber).IsUnique();
            e.HasOne(p => p.Supplier)
             .WithMany(s => s.PurchaseOrders)
             .HasForeignKey(p => p.SupplierId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<PurchaseOrderItem>(e =>
        {
            e.Property(i => i.UnitPrice).HasPrecision(18, 2);
            e.Property(i => i.GstRate).HasPrecision(5, 2);
            e.Ignore(i => i.TotalPrice);
        });

        builder.Entity<SaleInvoice>(e =>
        {
            e.HasIndex(s => s.InvoiceNumber).IsUnique();
            e.Property(s => s.SubTotal).HasPrecision(18, 2);
            e.Property(s => s.DiscountAmount).HasPrecision(18, 2);
            e.Property(s => s.GstAmount).HasPrecision(18, 2);
            e.Property(s => s.TotalAmount).HasPrecision(18, 2);
            e.Property(s => s.PaidAmount).HasPrecision(18, 2);
            e.Ignore(s => s.BalanceAmount);
        });

        builder.Entity<SaleInvoiceItem>(e =>
        {
            e.Property(i => i.UnitPrice).HasPrecision(18, 2);
            e.Property(i => i.DiscountPercent).HasPrecision(5, 2);
            e.Property(i => i.GstRate).HasPrecision(5, 2);
            e.Ignore(i => i.Amount);
            e.HasOne(i => i.Medicine)
             .WithMany(m => m.SaleItems)
             .HasForeignKey(i => i.MedicineId)
             .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(i => i.Batch)
             .WithMany(b => b.SaleItems)
             .HasForeignKey(i => i.BatchId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<StockAdjustment>(e =>
        {
            e.HasOne(a => a.Batch)
             .WithMany(b => b.Adjustments)
             .HasForeignKey(a => a.BatchId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ─── Seed Data ────────────────────────────────────────
        MediSync.API.Data.Seeders.MedicineSeeder.SeedMedicines(builder);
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
