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
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { NexCareRoleService } from '../../../../core/services/nexcare-role.service';
import { AppointmentFormDialogComponent } from '../appointment-form-dialog/appointment-form-dialog.component';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Appointments</div>
          <div class="page-header__subtitle">{{ totalCount() }} total appointments</div>
        </div>
        <div style="display:flex;gap:10px">
          <input type="date" [ngModel]="selectedDate" (ngModelChange)="selectedDate = $event; load()" class="filter-input" />
          <mat-select placeholder="Status" [ngModel]="selectedStatus" (ngModelChange)="selectedStatus = $event; load()" class="filter-select" style="width:150px">
            <mat-option [value]="undefined">All Status</mat-option>
            <mat-option value="Scheduled">Scheduled</mat-option>
            <mat-option value="Confirmed">Confirmed</mat-option>
            <mat-option value="Completed">Completed</mat-option>
            <mat-option value="Cancelled">Cancelled</mat-option>
          </mat-select>
          @if (roleService.canDo('bookAppointments')) {
            <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Appointment</button>
          }
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && appointments().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (appointments().length === 0) {
          <div class="empty-state"><mat-icon>calendar_today</mat-icon><p>No appointments found</p></div>
        } @else {
          <table mat-table [dataSource]="appointments()" style="width:100%">
            <ng-container matColumnDef="token"><th mat-header-cell *matHeaderCellDef>Token</th><td mat-cell *matCellDef="let a"><span class="badge badge--primary">{{ a.tokenNumber }}</span></td></ng-container>
            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef>Patient</th>
              <td mat-cell *matCellDef="let a">
                <div style="font-weight:600;font-size:13px">{{ a.patientName }}</div>
                <div style="font-size:11px;color:var(--text-muted);display:flex;align-items:center;gap:6px">
                  {{ a.patientCode }}
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="doctor"><th mat-header-cell *matHeaderCellDef>Doctor</th><td mat-cell *matCellDef="let a"><div style="font-size:13px">{{ a.doctorName }}</div><div style="font-size:11px;color:var(--text-muted)">{{ a.departmentName }}</div></td></ng-container>
            <ng-container matColumnDef="datetime"><th mat-header-cell *matHeaderCellDef>Date & Time</th><td mat-cell *matCellDef="let a" style="font-size:13px">{{ a.appointmentDateTime | date:'d MMM, h:mm a' }}</td></ng-container>
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Type</th>
              <td mat-cell *matCellDef="let a" style="text-align:center">
                @if (!a.type || a.type === 'General Consultation') {
                  <span class="badge badge--info" style="font-size:11px;padding:4px 8px;width:95px;display:inline-block;text-align:center;white-space:nowrap">Genr. Conslt.</span>
                } @else {
                  <span class="badge badge--info" style="font-size:11px;padding:4px 8px;width:95px;display:inline-block;text-align:center;white-space:nowrap">{{ a.type }}</span>
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Status</th>
              <td mat-cell *matCellDef="let a" style="text-align:center"><span [class]="getStatusClass(a.status)">{{ formatStatus(a.status) }}</span></td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef style="text-align:center;width:100px">Actions</th>
              <td mat-cell *matCellDef="let a" style="text-align:center">
                @if (roleService.canDo('updateAppointmentStatus')) {
                  <button class="btn btn--secondary btn--sm" [matMenuTriggerFor]="menu"><mat-icon style="font-size:16px">more_vert</mat-icon></button>
                  <mat-menu #menu>
                    @if (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Receptionist') {
                      <button mat-menu-item (click)="updateStatus(a, 'Scheduled')">📅 Schedule</button>
                    }
                    @if (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Doctor') {
                      <button mat-menu-item (click)="updateStatus(a, 'Confirmed')">✅ Confirm</button>
                      <button mat-menu-item (click)="updateStatus(a, 'InProgress')">▶️ Start</button>
                      <button mat-menu-item (click)="updateStatus(a, 'Completed')">✔️ Complete</button>
                      <button mat-menu-item (click)="updateStatus(a, 'RescheduleRequested')">🔄 Request Reschedule</button>
                    }
                    @if (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Receptionist') {
                      <button mat-menu-item (click)="updateStatus(a, 'Cancelled')">❌ Cancel</button>
                    }
                  </mat-menu>
                }
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50, 100]" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class AppointmentListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  roleService = inject(NexCareRoleService);

  cols = ['token', 'patient', 'doctor', 'datetime', 'type', 'status', 'actions'];
  appointments = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  selectedDate = '';
  selectedStatus?: string;
  page = 1;
  pageSize = 20;

  radiologyDeptId: string | null = null;

  ngOnInit() { 
    if (this.roleService.activeRole() === 'Admin' || this.roleService.activeRole() === 'Receptionist') {
      this.api.getDepartments().subscribe(res => {
        const dept = res.data.find((d: any) => d.name === 'Radiology');
        if (dept) this.radiologyDeptId = dept.id;
        this.load();
      });
    } else {
      this.load();
    }
  }

  load() {
    this.loading.set(true);
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.selectedDate) params['date'] = this.selectedDate;
    if (this.selectedStatus) params['status'] = this.selectedStatus;
    if (this.radiologyDeptId) params['excludeDepartmentId'] = this.radiologyDeptId;
    this.api.getAppointments(params).subscribe({ next: (res) => { this.appointments.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm() {
    const dialogRef = this.dialog.open(AppointmentFormDialogComponent, { width: '600px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }

  updateStatus(appt: any, status: string) {
    this.api.updateAppointmentStatus(appt.id, status).subscribe({ 
      next: () => { 
        this.snackBar.open(`Status → ${status}`, 'OK', { duration: 2000 }); 
        appt.status = status; 
      }, 
      error: () => this.snackBar.open('Failed to update status.', 'OK', { duration: 2000 }) 
    });
  }

  getStatusClass(status: string): string {
    const m: any = { Scheduled: 'badge badge--info', Confirmed: 'badge badge--purple', InProgress: 'badge badge--warning', Completed: 'badge badge--success', Cancelled: 'badge badge--danger', NoShow: 'badge badge--gray', RescheduleRequested: 'badge badge--warning' };
    if (status === 'RescheduleRequested') return 'badge badge--warning'; // Or another suitable style
    return m[status] || 'badge badge--gray';
  }

  formatStatus(status: string): string {
    if (status === 'RescheduleRequested') return 'Reschedule Requested';
    if (status === 'InProgress') return 'In Progress';
    return status;
  }
}
