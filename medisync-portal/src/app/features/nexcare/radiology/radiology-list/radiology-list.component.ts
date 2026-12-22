import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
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
import { AuthService } from '../../../../core/services/auth.service';
import { RadiologyFormDialogComponent } from '../radiology-form-dialog/radiology-form-dialog.component';
import { RadiologyReportDialogComponent } from '../radiology-report-dialog/radiology-report-dialog.component';

@Component({
  selector: 'app-radiology-list',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Radiology Dashboard</div>
          <div class="page-header__subtitle">{{ totalCount() }} radiology orders to process</div>
        </div>
        <div style="display:flex;gap:10px">
          <mat-select placeholder="Status" [(ngModel)]="selectedStatus" (ngModelChange)="load()" class="filter-select" style="width:160px">
            <mat-option [value]="undefined">All Orders</mat-option>
            <mat-option value="Ordered">Ordered</mat-option>
            <mat-option value="ScanCompleted">Scan Completed</mat-option>
            <mat-option value="InProgress">In Progress</mat-option>
            <mat-option value="Completed">Completed</mat-option>
            <mat-option value="Cancelled">Cancelled</mat-option>
          </mat-select>
          @if (roleService.canDo('createLabOrders') || roleService.activeRole() === 'Doctor') {
            <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Radiology Order</button>
          }
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && orders().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (orders().length === 0) {
          <div class="empty-state"><mat-icon>medical_services</mat-icon><p>No radiology orders found</p></div>
        } @else {
          <table mat-table [dataSource]="orders()" style="width:100%">
            <ng-container matColumnDef="orderNo">
              <th mat-header-cell *matHeaderCellDef>Order No</th>
              <td mat-cell *matCellDef="let o"><span class="badge badge--primary">{{ o.orderNumber }}</span></td>
            </ng-container>
            
            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef>Patient</th>
              <td mat-cell *matCellDef="let o">
                <div style="font-weight:600;font-size:13px">{{ o.patientName }}</div>
                <div style="font-size:11px;color:var(--text-muted);display:flex;align-items:center;gap:6px">
                  {{ o.patientCode }}
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="doctor">
              <th mat-header-cell *matHeaderCellDef>Ref. Doctor</th>
              <td mat-cell *matCellDef="let o">
                <div style="font-size:13px" [style.color]="o.doctorName ? 'inherit' : 'var(--text-muted)'" [style.font-style]="o.doctorName ? 'normal' : 'italic'">
                  {{ o.doctorName || 'No Ref. Doc.' }}
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="datetime">
              <th mat-header-cell *matHeaderCellDef>Date & Time</th>
              <td mat-cell *matCellDef="let o" style="font-size:13px">{{ o.orderDate | date:'d MMM, h:mm a' }}</td>
            </ng-container>

            <ng-container matColumnDef="scans">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Scans</th>
              <td mat-cell *matCellDef="let o" style="text-align:center">
                @if (o.scans.length > 0) {
                  <span class="badge badge--info" style="font-size:11px;padding:4px 8px;width:95px;display:inline-block;text-align:center;white-space:nowrap">{{ o.scans[0].scanName }}</span>
                  @if (o.scans.length > 1) {
                    <span style="font-size:11px;color:var(--text-muted);margin-left:4px">+{{ o.scans.length - 1 }}</span>
                  }
                } @else {
                  <span style="color:var(--text-muted);font-size:11px">—</span>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Status</th>
              <td mat-cell *matCellDef="let o" style="text-align:center"><span [class]="getStatusClass(o.status)">{{ formatStatus(o.status) }}</span></td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef style="text-align:center;width:100px">Actions</th>
              <td mat-cell *matCellDef="let o" style="text-align:center">
                @if (roleService.canDo('updateLabStatus') || roleService.activeRole() === 'Doctor' || roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Receptionist') {
                  <button class="btn btn--secondary btn--sm" [matMenuTriggerFor]="menu"><mat-icon style="font-size:16px">more_vert</mat-icon></button>
                  <mat-menu #menu>
                    @if (o.status !== 'Completed' && o.status !== 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Doctor' || roleService.activeRole() === 'LabTechnician')) {
                      <button mat-menu-item (click)="updateStatus(o, 'InProgress')">▶️ Mark In Progress</button>
                      <button mat-menu-item (click)="updateStatus(o, 'ScanCompleted')">📸 Mark Scan Completed</button>
                      <button mat-menu-item (click)="updateStatus(o, 'ProcessingReport')">⏳ Processing Report</button>
                    }
                    @if (o.status !== 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Doctor' || roleService.activeRole() === 'LabTechnician')) {
                      <button mat-menu-item (click)="addReport(o)">📄 {{ o.report ? 'View/Edit Report' : 'Upload/Write Report' }}</button>
                    }
                    @if (o.status !== 'Completed' && o.status !== 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Doctor' || roleService.activeRole() === 'LabTechnician')) {
                      <button mat-menu-item (click)="updateStatus(o, 'Completed')">✔️ Mark Completed</button>
                    }
                    @if (o.status !== 'Completed' && o.status !== 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Receptionist')) {
                      <button mat-menu-item (click)="updateStatus(o, 'Cancelled')">❌ Cancel Order</button>
                    }
                    @if (o.status === 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Doctor' || roleService.activeRole() === 'Receptionist')) {
                      <button mat-menu-item (click)="updateStatus(o, 'Ordered')">↩️ Restore to Ordered</button>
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
export class RadiologyListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);
  roleService = inject(NexCareRoleService);

  cols = ['orderNo', 'patient', 'doctor', 'datetime', 'scans', 'status', 'actions'];
  orders = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  selectedStatus?: string;
  page = 1;
  pageSize = 20;

  doctorId: string | null = null;
  
  ngOnInit() { 
    if (this.roleService.activeRole() === 'Doctor') {
      const u = this.auth.currentUser();
      if (u) {
        this.api.getDoctorByUserId(u.id).subscribe(res => {
          if (res.data) this.doctorId = res.data.id;
          this.load();
        });
        return;
      }
    }
    this.load(); 
  }

  load() {
    this.loading.set(true);
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.selectedStatus) params['status'] = this.selectedStatus;
    if (this.doctorId) params['doctorId'] = this.doctorId;

    this.fetchOrders(params);
  }

  private fetchOrders(params: any) {
    this.api.getRadiologyOrders(params).subscribe({
      next: (res) => {
        this.orders.set(res.data.items);
        this.totalCount.set(res.data.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm() {
    const dialogRef = this.dialog.open(RadiologyFormDialogComponent, { width: '800px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }

  addReport(order: any) {
    const dialogRef = this.dialog.open(RadiologyReportDialogComponent, { width: '600px', data: order });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateStatus(order, 'Completed');
      }
    });
  }

  viewReport(order: any) {
    this.dialog.open(RadiologyReportDialogComponent, { width: '600px', data: order });
  }

  updateStatus(o: any, status: string) {
    this.api.updateRadiologyOrderStatus(o.id, status).subscribe({
      next: () => {
        this.snackBar.open(`Status updated to ${status}`, 'OK', { duration: 2000 });
        this.load();
      },
      error: () => this.snackBar.open('Failed to update status.', 'OK', { duration: 2000 })
    });
  }

  formatStatus(status: string): string {
    if (status === 'ScanCompleted') return 'Scan Completed';
    if (status === 'ProcessingReport') return 'Processing Report';
    if (status === 'InProgress') return 'In Progress';
    return status;
  }

  getStatusClass(status: string): string {
    const m: any = { Ordered: 'badge badge--warning', ScanCompleted: 'badge badge--info', ProcessingReport: 'badge badge--primary', InProgress: 'badge badge--purple', Completed: 'badge badge--success', Cancelled: 'badge badge--danger' };
    return m[status] || 'badge badge--gray';
  }
}
