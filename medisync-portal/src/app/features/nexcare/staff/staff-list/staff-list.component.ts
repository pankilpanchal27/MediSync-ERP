import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { StaffFormDialogComponent } from '../staff-form-dialog/staff-form-dialog.component';
import { ChangePasswordDialogComponent } from '../../../../shared/components/change-password-dialog/change-password-dialog.component';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Staff Management</div>
          <div class="page-header__subtitle">{{ totalCount() }} staff members</div>
        </div>
        <div style="display:flex;gap:10px">
          <input type="text" [(ngModel)]="searchQuery" (keyup.enter)="load()" placeholder="Search staff..." class="filter-input" style="width:250px" />
          <button class="btn btn--secondary" (click)="load()"><mat-icon>search</mat-icon></button>
          <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> Add Staff</button>
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && staffList().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (staffList().length === 0) {
          <div class="empty-state"><mat-icon>badge</mat-icon><p>No staff members found</p></div>
        } @else {
          <table mat-table [dataSource]="staffList()" [trackBy]="trackById" style="width:100%">
            <ng-container matColumnDef="staff">
              <th mat-header-cell *matHeaderCellDef>Staff Member</th>
              <td mat-cell *matCellDef="let s">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:36px;height:36px;border-radius:50%;background:var(--bg-main);display:flex;align-items:center;justify-content:center;color:var(--primary);font-weight:600;font-size:12px">{{ s.firstName[0] }}{{ s.lastName[0] }}</div>
                  <div>
                    <div style="font-weight:600;font-size:13px">{{ s.firstName }} {{ s.lastName }}</div>
                    <div style="font-size:11px;color:var(--text-muted)">{{ s.staffCode }}</div>
                  </div>
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="role">
              <th mat-header-cell *matHeaderCellDef>Role & Dept</th>
              <td mat-cell *matCellDef="let s"><div style="font-size:13px;font-weight:500">{{ s.designation }}</div><div style="font-size:11px;color:var(--text-muted)">{{ s.departmentName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="contact">
              <th mat-header-cell *matHeaderCellDef>Contact</th>
              <td mat-cell *matCellDef="let s">
                @if (s.phone) { <div style="font-size:12px;margin-bottom:2px"><mat-icon style="font-size:12px;width:12px;height:12px;vertical-align:middle;margin-right:4px">phone</mat-icon>{{ s.phone }}</div> }
                @if (s.email) { <div style="font-size:12px;color:var(--text-muted)"><mat-icon style="font-size:12px;width:12px;height:12px;vertical-align:middle;margin-right:4px">email</mat-icon>{{ s.email }}</div> }
              </td>
            </ng-container>
            <ng-container matColumnDef="shift">
              <th mat-header-cell *matHeaderCellDef>Shift</th>
              <td mat-cell *matCellDef="let s"><div style="font-size:13px;font-weight:500">{{ s.shift }}</div></td>
            </ng-container>
            <ng-container matColumnDef="salary">
              <th mat-header-cell *matHeaderCellDef>Salary</th>
              <td mat-cell *matCellDef="let s"><div style="font-size:13px;font-weight:500">{{ s.salary ? ('₹' + (s.salary | number:'1.0-0')) : '-' }}</div></td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Status</th>
              <td mat-cell *matCellDef="let s" style="text-align:center">
                @if (s.isActive) { <span class="badge badge--success">Active</span> }
                @else { <span class="badge badge--gray">Inactive</span> }
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let s" style="text-align:right">
                <button class="btn btn--secondary btn--sm" [matMenuTriggerFor]="menu"><mat-icon style="font-size:16px">more_vert</mat-icon></button>
                <mat-menu #menu>
                  <button mat-menu-item (click)="openForm(s)">✏️ Edit Details</button>
                  @if (auth.hasRole('Admin') && s.isDepartmentLoginEnabled) {
                    <button mat-menu-item (click)="openResetPassword(s)">🔐 Reset Password</button>
                  }
                  @if (s.isActive) { <button mat-menu-item (click)="toggleStatus(s)">⏸️ Deactivate</button> }
                  @else { <button mat-menu-item (click)="toggleStatus(s)">▶️ Activate</button> }
                  <button mat-menu-item (click)="deleteStaff(s)" style="color: #ef4444">🗑️ Remove Staff</button>
                </mat-menu>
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
export class StaffListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  auth = inject(AuthService);

  cols = ['staff', 'role', 'contact', 'shift', 'salary', 'status', 'actions'];
  staffList = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  searchQuery = '';
  page = 1;
  pageSize = 20;

  ngOnInit() { this.load(); }

  trackById(index: number, item: any) {
    return item.id;
  }

  load() {
    this.loading.set(true);
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.searchQuery) params['searchTerm'] = this.searchQuery;
    
    this.api.getStaff(params).subscribe({
      next: (res: any) => {
        this.staffList.set(res.data.items);
        this.totalCount.set(res.data.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm(staff?: any) {
    const dialogRef = this.dialog.open(StaffFormDialogComponent, { width: '800px', data: staff });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }

  toggleStatus(staff: any) {
    const newStatus = !staff.isActive;
    this.api.updateStaffStatus(staff.id, newStatus).subscribe({
      next: () => {
        this.snackBar.open(`Staff ${newStatus ? 'activated' : 'deactivated'}`, 'OK', { duration: 2000 });
        this.load();
      },
      error: () => this.snackBar.open('Failed to update status', 'OK', { duration: 2000 })
    });
  }

  deleteStaff(staff: any) {
    if (!confirm(`Remove ${staff.firstName} ${staff.lastName}?`)) return;
    this.api.deleteStaff(staff.id).subscribe({
      next: () => { this.snackBar.open('Staff removed', 'OK', { duration: 2000 }); this.load(); },
      error: () => this.snackBar.open('Failed to remove staff', 'OK', { duration: 2000 })
    });
  }

  openResetPassword(staff: any) {
    this.dialog.open(ChangePasswordDialogComponent, {
      width: '90%', maxWidth: '480px',
      data: { targetUserId: staff.userId, targetName: staff.firstName + ' ' + staff.lastName }
    });
  }
}
