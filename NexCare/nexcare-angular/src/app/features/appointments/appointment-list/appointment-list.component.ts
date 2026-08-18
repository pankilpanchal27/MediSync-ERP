import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { NexCareApiService } from '../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Appointments</div>
          <div class="page-header__subtitle">{{ totalCount() }} total appointments</div>
        </div>
        <div style="display:flex;gap:10px">
          <input type="date" [(ngModel)]="selectedDate" (change)="load()" style="background:var(--bg-card-2);border:1px solid var(--border);border-radius:8px;padding:8px 12px;color:var(--text-primary);font-size:13px" />
          <mat-select placeholder="Status" [(ngModel)]="selectedStatus" (ngModelChange)="load()" style="width:150px;background:var(--bg-card-2);border:1px solid var(--border);border-radius:8px;padding:8px 12px;color:var(--text-primary)">
            <mat-option [value]="undefined">All Status</mat-option>
            <mat-option value="Scheduled">Scheduled</mat-option>
            <mat-option value="Confirmed">Confirmed</mat-option>
            <mat-option value="Completed">Completed</mat-option>
            <mat-option value="Cancelled">Cancelled</mat-option>
          </mat-select>
          <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Appointment</button>
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading()) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (appointments().length === 0) {
          <div class="empty-state"><mat-icon>calendar_today</mat-icon><p>No appointments found</p></div>
        } @else {
          <table mat-table [dataSource]="appointments()" style="width:100%">
            <ng-container matColumnDef="token"><th mat-header-cell *matHeaderCellDef>Token</th><td mat-cell *matCellDef="let a"><span class="badge badge--purple">{{ a.tokenNumber }}</span></td></ng-container>
            <ng-container matColumnDef="patient"><th mat-header-cell *matHeaderCellDef>Patient</th><td mat-cell *matCellDef="let a"><div style="font-weight:600;font-size:13px">{{ a.patientName }}</div><div style="font-size:11px;color:var(--text-muted)">{{ a.patientCode }}</div></td></ng-container>
            <ng-container matColumnDef="doctor"><th mat-header-cell *matHeaderCellDef>Doctor</th><td mat-cell *matCellDef="let a"><div style="font-size:13px">{{ a.doctorName }}</div><div style="font-size:11px;color:var(--text-muted)">{{ a.departmentName }}</div></td></ng-container>
            <ng-container matColumnDef="datetime"><th mat-header-cell *matHeaderCellDef>Date & Time</th><td mat-cell *matCellDef="let a" style="font-size:13px">{{ a.appointmentDateTime | date:'d MMM, h:mm a' }}</td></ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let a"><span [class]="getStatusClass(a.status)">{{ a.status }}</span></td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let a" style="text-align:right">
                <button class="btn btn--secondary btn--sm" [matMenuTriggerFor]="menu"><mat-icon style="font-size:16px">more_vert</mat-icon></button>
                <mat-menu #menu><button mat-menu-item (click)="updateStatus(a, 'Confirmed')">✅ Confirm</button><button mat-menu-item (click)="updateStatus(a, 'InProgress')">▶️ Start</button><button mat-menu-item (click)="updateStatus(a, 'Completed')">✔️ Complete</button><button mat-menu-item (click)="updateStatus(a, 'Cancelled')">❌ Cancel</button></mat-menu>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="20" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class AppointmentListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);

  cols = ['token', 'patient', 'doctor', 'datetime', 'status', 'actions'];
  appointments = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  selectedDate = '';
  selectedStatus?: string;
  page = 1;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const params: any = { page: this.page, pageSize: 20 };
    if (this.selectedDate) params['date'] = this.selectedDate;
    if (this.selectedStatus) params['status'] = this.selectedStatus;
    this.api.getAppointments(params).subscribe({ next: (res) => { this.appointments.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.load(); }

  openForm() { this.snackBar.open('Appointment booking form — coming soon!', 'OK', { duration: 2000 }); }

  updateStatus(appt: any, status: string) {
    this.api.updateAppointmentStatus(appt.id, status).subscribe({ next: () => { this.snackBar.open(`Status → ${status}`, 'OK', { duration: 2000 }); this.load(); }, error: () => this.snackBar.open('Failed to update status.', 'OK', { duration: 2000 }) });
  }

  getStatusClass(status: string): string {
    const m: any = { Scheduled: 'badge badge--info', Confirmed: 'badge badge--purple', InProgress: 'badge badge--warning', Completed: 'badge badge--success', Cancelled: 'badge badge--danger', NoShow: 'badge badge--gray' };
    return m[status] || 'badge badge--gray';
  }
}
