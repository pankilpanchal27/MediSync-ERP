import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NexCareApiService } from '../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Staff Management</div>
          <div class="page-header__subtitle">{{ totalCount() }} staff members</div>
        </div>
        <div style="display:flex;gap:10px">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input placeholder="Search staff..." [(ngModel)]="searchTerm" (input)="onSearch()" />
          </div>
          <button class="btn btn--primary" (click)="snack.open('Staff form — coming soon!','OK',{duration:2000})">
            <mat-icon>person_add</mat-icon> Add Staff
          </button>
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading()) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (staff().length === 0) {
          <div class="empty-state"><mat-icon>badge</mat-icon><p>No staff found</p></div>
        } @else {
          <table mat-table [dataSource]="staff()" style="width:100%">
            <ng-container matColumnDef="code"><th mat-header-cell *matHeaderCellDef>Code</th><td mat-cell *matCellDef="let s"><span class="badge badge--gray">{{ s.staffCode }}</span></td></ng-container>
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Staff Member</th>
              <td mat-cell *matCellDef="let s">
                <div style="display:flex;align-items:center;gap:10px">
                  <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0">{{ s.firstName?.charAt(0) }}{{ s.lastName?.charAt(0) }}</div>
                  <div><div style="font-weight:600;font-size:13px">{{ s.firstName }} {{ s.lastName }}</div><div style="font-size:11px;color:var(--text-muted)">{{ s.designation }}</div></div>
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="department"><th mat-header-cell *matHeaderCellDef>Department</th><td mat-cell *matCellDef="let s"><span class="badge badge--info">{{ s.departmentName || '—' }}</span></td></ng-container>
            <ng-container matColumnDef="shift">
              <th mat-header-cell *matHeaderCellDef>Shift</th>
              <td mat-cell *matCellDef="let s">
                <span [class]="getShiftClass(s.shift)">{{ s.shift }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Phone</th><td mat-cell *matCellDef="let s" style="font-size:12px">{{ s.phone || '—' }}</td></ng-container>
            <ng-container matColumnDef="joining"><th mat-header-cell *matHeaderCellDef>Joining Date</th><td mat-cell *matCellDef="let s" style="font-size:12px;color:var(--text-muted)">{{ s.joiningDate | date:'d MMM yyyy' }}</td></ng-container>
            <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let s"><span [class]="s.isActive ? 'badge badge--success' : 'badge badge--danger'">{{ s.isActive ? 'Active' : 'Inactive' }}</span></td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let s" style="text-align:right"><button class="btn btn--secondary btn--sm" (click)="snack.open('Edit staff — coming soon!','OK',{duration:2000})"><mat-icon style="font-size:16px">edit</mat-icon></button></td></ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="20" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class StaffListComponent implements OnInit {
  private api = inject(NexCareApiService);
  snack = inject(MatSnackBar);

  cols = ['code', 'name', 'department', 'shift', 'phone', 'joining', 'status', 'actions'];
  staff = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  searchTerm = '';
  page = 1;
  private searchTimer: any;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getStaff(this.page, 20, this.searchTerm || undefined).subscribe({ next: (res) => { this.staff.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  onSearch() { clearTimeout(this.searchTimer); this.searchTimer = setTimeout(() => { this.page = 1; this.load(); }, 400); }
  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.load(); }

  getShiftClass(shift: string): string {
    const m: any = { Morning: 'badge badge--warning', Afternoon: 'badge badge--info', Night: 'badge badge--purple', Rotating: 'badge badge--gray' };
    return m[shift] || 'badge badge--gray';
  }
}
