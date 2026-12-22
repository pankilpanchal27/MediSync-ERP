using Microsoft.EntityFrameworkCore;
using MediSync.API.Data;
using MediSync.API.Models.NexCare;

namespace MediSync.API.Services.NexCare;

public class AppointmentStatusWorker : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<AppointmentStatusWorker> _logger;

    public AppointmentStatusWorker(IServiceProvider serviceProvider, ILogger<AppointmentStatusWorker> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Appointment Status Worker is starting.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessAppointmentsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating appointment statuses.");
            }

            // Wait for 1 minute before checking again
            await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
        }

        _logger.LogInformation("Appointment Status Worker is stopping.");
    }

    private async Task ProcessAppointmentsAsync(CancellationToken stoppingToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MediSyncDbContext>();
        
        var now = DateTime.Now;
        bool changesMade = false;

        // 1. Mark 'Scheduled' appointments as 'Cancelled' if Now >= AppointmentDateTime
        var scheduledAppointments = await dbContext.Appointments
            .Where(a => a.Status == AppointmentStatus.Scheduled && now >= a.AppointmentDateTime)
            .ToListAsync(stoppingToken);

        if (scheduledAppointments.Any())
        {
            foreach (var appt in scheduledAppointments)
            {
                appt.Status = AppointmentStatus.Cancelled;
            }
            changesMade = true;
            _logger.LogInformation($"Marked {scheduledAppointments.Count} appointment(s) as Cancelled.");
        }

        // 1.5 Mark 'Confirmed' appointments as 'InProgress' if Now >= AppointmentDateTime
        var confirmedAppointments = await dbContext.Appointments
            .Where(a => a.Status == AppointmentStatus.Confirmed && now >= a.AppointmentDateTime)
            .ToListAsync(stoppingToken);

        if (confirmedAppointments.Any())
        {
            foreach (var appt in confirmedAppointments)
            {
                appt.Status = AppointmentStatus.InProgress;
            }
            changesMade = true;
            _logger.LogInformation($"Marked {confirmedAppointments.Count} appointment(s) as InProgress.");
        }

        // 2. Mark 'InProgress' appointments as 'Completed' if Now >= AppointmentDateTime + 20 mins
        var inProgressAppointments = await dbContext.Appointments
            .Where(a => a.Status == AppointmentStatus.InProgress && now >= a.AppointmentDateTime.AddMinutes(20))
            .ToListAsync(stoppingToken);

        if (inProgressAppointments.Any())
        {
            foreach (var appt in inProgressAppointments)
            {
                appt.Status = AppointmentStatus.Completed;
            }
            changesMade = true;
            _logger.LogInformation($"Marked {inProgressAppointments.Count} appointment(s) as Completed.");
        }

        if (changesMade)
        {
            await dbContext.SaveChangesAsync(stoppingToken);
        }
    }
}
