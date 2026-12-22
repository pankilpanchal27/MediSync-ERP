using MediSync.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MediSync.API.Controllers;

[ApiController]
[Route("api/check")]
[AllowAnonymous]
public class CheckController(MediSyncDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var count = await db.Medicines.CountAsync();
        return Ok(new { MedicineCount = count });
    }
    [HttpGet("reset-data")]
    public async Task<IActionResult> ResetData()
    {
        // Reset prescriptions so they are pending again
        var prescriptions = await db.Prescriptions.ToListAsync();
        foreach (var p in prescriptions)
        {
            p.IsDispensed = false;
        }

        // Push expiry dates out to 2030 so stock is valid
        var batches = await db.MedicineBatches.ToListAsync();
        foreach (var b in batches)
        {
            b.ExpiryDate = new DateOnly(2030, 12, 31);
        }

        await db.SaveChangesAsync();
        return Ok("Data reset successfully for testing!");
    }

    [HttpGet("debug")]
    public async Task<IActionResult> Debug()
    {
        var prescriptions = await db.Prescriptions.Select(p => new { p.Id, FirstName = p.Patient!.FirstName, LastName = p.Patient!.LastName, p.IsDispensed }).ToListAsync();
        var batches = await db.MedicineBatches.Select(b => new { b.MedicineId, b.Medicine.Name, b.ExpiryDate, b.CurrentQty, b.IsActive, b.IsDeleted }).ToListAsync();
        
        var today = DateOnly.FromDateTime(DateTime.Today);
        var medicines = await db.Medicines.Select(m => new {
            m.Name,
            TotalStock = m.Batches.Where(b => !b.IsDeleted && b.IsActive && b.ExpiryDate > today).Sum(b => (int?)b.CurrentQty) ?? 0
        }).ToListAsync();

        return Ok(new { Prescriptions = prescriptions, Batches = batches, Medicines = medicines });
    }
}
