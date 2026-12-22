import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { NexCareApiService } from '../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, BaseChartDirective, CurrencyPipe, DatePipe],
  template: `
    <div class="animate-fade-in" style="padding-bottom: 15px">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <div class="page-header__title">Dashboard</div>
          <div class="page-header__subtitle">NexCare Hospital Overview · {{ today | date:'EEEE, d MMMM yyyy' }}</div>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-overlay" style="height:400px">
          <mat-spinner diameter="40"/>
          <p>Loading dashboard data...</p>
        </div>
      } @else if (data()) {
        <!-- KPI Cards -->
        <div class="kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;margin-bottom:28px">
          @for (stat of stats(); track stat.label) {
            <div class="stat-card animate-fade-in">
              <div class="stat-card__icon" [style.background]="stat.iconBg">{{ stat.emoji }}</div>
              <div>
                <div class="stat-card__value" [style.color]="stat.color">{{ stat.value }}</div>
                <div class="stat-card__label">{{ stat.label }}</div>
              </div>
            </div>
          }
        </div>

        <!-- Charts Row -->
        <div class="grid-2-1" style="margin-bottom:20px">
          <!-- Revenue Chart -->
          <div class="chart-card">
            <div class="chart-card__title">💰 Monthly Revenue (Last 6 Months)</div>
            @if (revenueChartData()) {
              <div class="chart-wrapper">
                <canvas baseChart
                  [data]="revenueChartData()!"
                  [options]="lineChartOptions"
                  type="line">
                </canvas>
              </div>
            }
          </div>

          <!-- Appointment Status -->
          <div class="chart-card">
            <div class="chart-card__title">📅 Appointments by Status</div>
            @if (statusChartData()) {
              <div class="chart-wrapper">
                <canvas baseChart
                  [data]="statusChartData()!"
                  [options]="doughnutOptions"
                  type="doughnut">
                </canvas>
              </div>
            }
          </div>
        </div>

        <!-- Bottom Row -->
        <div class="grid-1-1">
          <!-- Top Doctors -->
          <div class="card">
            <div style="font-size:14px;font-weight:600;margin-bottom:16px">🏆 Top Doctors by Appointments</div>
            @for (doc of data()!.topDoctors; track doc.doctorName; let i = $index) {
              <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
                <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0">{{ i + 1 }}</div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ doc.doctorName }}</div>
                  <div style="font-size:11px;color:var(--text-muted)">{{ doc.specialization }}</div>
                </div>
                <div class="badge badge--primary">{{ doc.appointmentCount }} appts</div>
              </div>
            }
          </div>

          <!-- Department Load -->
          <div class="chart-card">
            <div class="chart-card__title">🏥 Department Load (Last 30 Days)</div>
            @if (deptChartData()) {
              <div class="chart-wrapper">
                <canvas baseChart
                  [data]="deptChartData()!"
                  [options]="barChartOptions"
                  type="bar">
                </canvas>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(NexCareApiService);
  today = new Date();

  loading = signal(true);
  data = signal<any>(null);
  stats = signal<any[]>([]);
  revenueChartData = signal<ChartData<'line'> | null>(null);
  statusChartData = signal<ChartData<'doughnut'> | null>(null);
  deptChartData = signal<ChartData<'bar'> | null>(null);

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1d27', titleColor: '#f0f2ff', bodyColor: '#94a3b8', borderColor: '#27304a', borderWidth: 1 } },
    scales: {
      x: { grid: { color: 'rgba(128, 128, 128, 0.15)' }, ticks: { color: '#8898aa' } },
      y: { grid: { color: 'rgba(128, 128, 128, 0.15)' }, ticks: { color: '#8898aa', callback: (v) => `₹${Number(v).toLocaleString()}` } }
    }
  };

  doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 12, font: { size: 11 } } }, tooltip: { backgroundColor: '#1a1d27', titleColor: '#f0f2ff', bodyColor: '#94a3b8' } },
    cutout: '65%'
  };

  barChartOptions: ChartOptions<'bar'> = {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1d27', titleColor: '#f0f2ff', bodyColor: '#94a3b8' } },
    scales: {
      x: { grid: { color: 'rgba(128, 128, 128, 0.15)' }, ticks: { color: '#8898aa' } },
      y: { grid: { display: false }, ticks: { color: '#8898aa', font: { size: 11 } } }
    }
  };

  ngOnInit() {
    this.api.getDashboard().subscribe({
      next: (res: any) => {
        const d = res.data;
        this.data.set(d);
        this.buildStats(d);
        this.buildCharts(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private buildStats(d: any) {
    this.stats.set([
      { emoji: '👥', label: 'Total Patients', value: d.totalPatients.toLocaleString(), color: '#a5b4fc', iconBg: 'rgba(99,102,241,0.12)' },
      { emoji: '📅', label: "Today's Appts", value: d.todayAppointments, color: '#34d399', iconBg: 'rgba(16,185,129,0.12)' },
      { emoji: '🩺', label: 'Active Doctors', value: d.totalDoctors, color: '#60a5fa', iconBg: 'rgba(59,130,246,0.12)' },
      { emoji: '🏥', label: 'Departments', value: d.activeDepartments, color: '#fbbf24', iconBg: 'rgba(245,158,11,0.12)' },
      { emoji: '💰', label: "Today's Revenue", value: `₹${(d.todayRevenue || 0).toLocaleString()}`, color: '#34d399', iconBg: 'rgba(16,185,129,0.12)' },
      { emoji: '📊', label: 'Monthly Revenue', value: `₹${(d.monthlyRevenue || 0).toLocaleString()}`, color: '#c084fc', iconBg: 'rgba(192,132,252,0.12)' },
      { emoji: '⏳', label: 'Pending Appts', value: d.pendingAppointments, color: '#fbbf24', iconBg: 'rgba(245,158,11,0.12)' },
      { emoji: '🧪', label: 'Pending Lab Orders', value: d.pendingLabOrders, color: '#f87171', iconBg: 'rgba(239,68,68,0.12)' },
      { emoji: '🆕', label: 'New Patients Today', value: d.todayNewPatients, color: '#a5b4fc', iconBg: 'rgba(99,102,241,0.12)' },
      { emoji: '👨‍⚕️', label: 'Total Staff', value: d.totalStaff, color: '#94a3b8', iconBg: 'rgba(148,163,184,0.12)' },
    ]);
  }

  private buildCharts(d: any) {
    // Revenue line chart
    this.revenueChartData.set({
      labels: d.monthlyRevenueChart?.map((m: any) => m.month) || [],
      datasets: [{
        data: d.monthlyRevenueChart?.map((m: any) => m.revenue) || [],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.15)',
        pointBackgroundColor: '#3b82f6',
        pointRadius: 4,
        tension: 0.4,
        fill: true
      }]
    });

    // Appointment status doughnut
    const statusColors = { Scheduled: '#6366f1', Confirmed: '#10b981', InProgress: '#0ea5e9', Completed: '#34d399', Cancelled: '#ef4444', NoShow: '#64748b' };
    this.statusChartData.set({
      labels: d.appointmentStatusChart?.map((s: any) => s.status) || [],
      datasets: [{
        data: d.appointmentStatusChart?.map((s: any) => s.count) || [],
        backgroundColor: d.appointmentStatusChart?.map((s: any) => (statusColors as any)[s.status] || '#6366f1') || [],
        borderWidth: 0,
        hoverOffset: 8
      }]
    });

    // Department bar chart
    this.deptChartData.set({
      labels: d.departmentLoad?.map((dep: any) => dep.department) || [],
      datasets: [{
        data: d.departmentLoad?.map((dep: any) => dep.patientCount) || [],
        backgroundColor: 'rgba(59,130,246,0.6)',
        borderRadius: 4,
        borderSkipped: false
      }]
    });
  }
}
