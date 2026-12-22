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
import { LabFormDialogComponent } from '../lab-form-dialog/lab-form-dialog.component';
import { LabReportDialogComponent } from '../lab-report-dialog/lab-report-dialog.component';

@Component({
  selector: 'app-lab-list',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Lab Dashboard</div>
          <div class="page-header__subtitle">{{ totalCount() }} lab orders to process</div>
        </div>
        <div style="display:flex;gap:10px">
          <mat-select placeholder="Status" [(ngModel)]="selectedStatus" (ngModelChange)="load()" class="filter-select" style="width:160px">
            <mat-option [value]="undefined">All Orders</mat-option>
            <mat-option value="Pending">Pending</mat-option>
            <mat-option value="SampleCollected">Sample Collected</mat-option>
            <mat-option value="InProgress">In Progress</mat-option>
            <mat-option value="Completed">Completed</mat-option>
            <mat-option value="Cancelled">Cancelled</mat-option>
          </mat-select>
          @if (roleService.canDo('createLabOrders')) {
            <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Lab Order</button>
          }
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && orders().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (orders().length === 0) {
          <div class="empty-state"><mat-icon>biotech</mat-icon><p>No lab orders found</p></div>
        } @else {
          <table mat-table [dataSource]="orders()" style="width:100%">
            <ng-container matColumnDef="orderNo">
              <th mat-header-cell *matHeaderCellDef>Order No</th>
              <td mat-cell *matCellDef="let o"><span style="font-weight:600;color:var(--primary)">{{ o.orderNumber }}</span><br/><span style="font-size:11px;color:var(--text-muted)">{{ o.orderDate | date:'d MMM yyyy' }}</span></td>
            </ng-container>
            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef>Patient & Doctor</th>
              <td mat-cell *matCellDef="let o"><div style="font-weight:600;font-size:13px">{{ o.patientName }}</div><div style="font-size:11px;color:var(--text-muted)">{{ o.doctorName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="tests">
              <th mat-header-cell *matHeaderCellDef>Tests & Notes</th>
              <td mat-cell *matCellDef="let o">
                <div style="display:flex;flex-wrap:wrap;gap:4px;padding:4px 0">
                  @for (t of o.tests; track t.id) { <span class="badge badge--gray" style="font-size:10px">{{ t.testName }}</span> }
                </div>
                @if (o.notes) {
                  <div style="margin-top:8px;padding-bottom:6px;font-size:11px;color:var(--text-muted);display:flex;align-items:flex-start;gap:6px">
                    <mat-icon style="font-size:14px;width:14px;height:14px;margin-top:0px">note</mat-icon> <span style="font-style:italic;line-height:1.4">{{ o.notes }}</span>
                  </div>
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let o"><span [class]="getStatusClass(o.status)">{{ o.status }}</span></td>
            </ng-container>
            <ng-container matColumnDef="report">
              <th mat-header-cell *matHeaderCellDef>Report</th>
              <td mat-cell *matCellDef="let o">
                @if (o.report) {
                  <span class="badge badge--info" style="cursor:pointer" (click)="viewReport(o)" [title]="o.report.interpretation">
                    <mat-icon style="font-size:12px;width:12px;height:12px">description</mat-icon> Available
                  </span>
                } @else { <span style="color:var(--text-muted);font-size:11px">—</span> }
              </td>
            </ng-container>
            <ng-container matColumnDef="payment">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Payment</th>
              <td mat-cell *matCellDef="let o" style="text-align:center">
                <div style="display:inline-block;text-align:center;padding:8px 0">
                  <div style="margin-bottom:4px">
                    <span class="badge" [class.badge--success]="o.isPaid" [class.badge--warning]="!o.isPaid">
                      {{ o.isPaid ? 'Paid' : 'Unpaid' }}
                    </span>
                  </div>
                  <div style="font-size:12px;font-weight:600">{{ o.totalFee | currency:'INR' }}</div>
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let o" style="text-align:right">
                @if (roleService.canDo('updateLabStatus') || roleService.canDo('createLabOrders')) {
                  <button class="btn btn--secondary btn--sm" [matMenuTriggerFor]="menu"><mat-icon style="font-size:16px">more_vert</mat-icon></button>
                  <mat-menu #menu>
                    @if ((o.status === 'Pending' || o.status === 'Ordered') && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'LabTechnician')) { <button mat-menu-item (click)="updateStatus(o, 'SampleCollected')">🧪 Mark Sample Collected</button> }
                    @if (o.status === 'SampleCollected' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'LabTechnician')) { <button mat-menu-item (click)="updateStatus(o, 'InProgress')">⚙️ Start Processing</button> }
                    @if (o.status === 'InProgress' && !o.report && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'LabTechnician')) { <button mat-menu-item (click)="addReport(o)">📝 Submit Report</button> }
                    @if (o.report) { <button mat-menu-item (click)="viewReport(o)">📄 View Report</button> }
                    @if (o.status !== 'Completed' && o.status !== 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'Receptionist')) { <button mat-menu-item (click)="updateStatus(o, 'Cancelled')">❌ Cancel Order</button> }
                    @if (o.status === 'Cancelled' && (roleService.activeRole() === 'Admin' || roleService.activeRole() === 'LabTechnician')) { <button mat-menu-item (click)="updateStatus(o, 'Ordered')">↩️ Restore to Ordered</button> }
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
export class LabListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);
  roleService = inject(NexCareRoleService);

  cols = ['orderNo', 'patient', 'tests', 'status', 'report', 'payment', 'actions'];
  orders = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  selectedStatus?: string;
  page = 1;
  pageSize = 20;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.selectedStatus) params['status'] = this.selectedStatus;

    this.fetchOrders(params);
  }

  private fetchOrders(params: any) {
    this.api.getLabOrders(params).subscribe({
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
    const dialogRef = this.dialog.open(LabFormDialogComponent, { width: '800px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }

  addReport(order: any) {
    const dialogRef = this.dialog.open(LabReportDialogComponent, { width: '600px', data: order });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateStatus(order, 'Completed');
      }
    });
  }

  viewReport(order: any) {
    this.dialog.open(LabReportDialogComponent, { width: '600px', data: order });
  }

  updateStatus(o: any, status: string) {
    this.api.updateLabStatus(o.id, status).subscribe({
      next: () => {
        this.snackBar.open(`Status updated to ${status}`, 'OK', { duration: 2000 });
        this.load();
      },
      error: () => this.snackBar.open('Failed to update status.', 'OK', { duration: 2000 })
    });
  }

  getStatusClass(status: string): string {
    const m: any = { Pending: 'badge badge--warning', SampleCollected: 'badge badge--info', InProgress: 'badge badge--purple', Completed: 'badge badge--success', Cancelled: 'badge badge--danger' };
    return m[status] || 'badge badge--gray';
  }
}
