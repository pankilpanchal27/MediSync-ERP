import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { DepartmentFormDialogComponent } from '../department-form-dialog/department-form-dialog.component';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule, DepartmentFormDialogComponent],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Departments</div>
          <div class="page-header__subtitle">{{ departments().length }} active departments</div>
        </div>
        <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> Add Department</button>
      </div>

      @if (loading() && departments().length === 0) {
        <div class="loading-overlay"><mat-spinner diameter="32"/></div>
      } @else {
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px">
          @for (dept of departments(); track dept.id) {
            <div class="card card--glow">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px">
                <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--secondary),var(--accent));display:flex;align-items:center;justify-content:center;font-size:20px">🏥</div>
                <span [class]="dept.isActive ? 'badge badge--success' : 'badge badge--danger'">{{ dept.isActive ? 'Active' : 'Inactive' }}</span>
              </div>
              <div style="font-size:16px;font-weight:700;margin-bottom:4px">{{ dept.name }}</div>
              @if (dept.description) { <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">{{ dept.description }}</div> }
              <div style="display:flex;gap:8px;font-size:12px;flex-wrap:wrap;margin-bottom:12px">
                @if (dept.doctorCount > 0) { <span class="badge badge--primary">{{ dept.doctorCount }} doctor{{ dept.doctorCount > 1 ? 's' : '' }}</span> }
                @if (dept.staffCount > 0) { <span class="badge badge--info">{{ dept.staffCount }} staff</span> }
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--text-secondary)">
                @if (dept.location) { <div style="display:flex;align-items:center;gap:6px;overflow:hidden"><mat-icon style="font-size:16px;width:16px;height:16px;flex-shrink:0">place</mat-icon> <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" [title]="dept.location">{{ dept.location }}</span></div> }
                @if (dept.phone) { <div style="display:flex;align-items:center;gap:6px;overflow:hidden"><mat-icon style="font-size:16px;width:16px;height:16px;flex-shrink:0">phone</mat-icon> <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" [title]="dept.phone">{{ dept.phone }}</span></div> }
              </div>
              <div style="display:flex;gap:8px;margin-top:16px">
                <button class="btn btn--secondary btn--sm" style="flex:1" (click)="openForm(dept)"><mat-icon style="font-size:16px">edit</mat-icon> Edit</button>
                <button class="btn btn--danger btn--sm" (click)="delete(dept)"><mat-icon style="font-size:16px">delete</mat-icon></button>
              </div>
            </div>
          }
          @if (departments().length === 0) { <div class="empty-state" style="grid-column:1/-1"><mat-icon>business</mat-icon><p>No departments found</p></div> }
        </div>
      }
    </div>
  `
})
export class DepartmentListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  departments = signal<any[]>([]);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getDepartments().subscribe({ next: (res) => { 
      const sorted = (res.data || []).sort((a: any, b: any) => (a.name || '').localeCompare(b.name || ''));
      this.departments.set(sorted); 
      this.loading.set(false); 
    }, error: () => this.loading.set(false) });
  }

  openForm(dept?: any) {
    const dialogRef = this.dialog.open(DepartmentFormDialogComponent, { width: '600px', data: dept });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }

  delete(dept: any) {
    if (!confirm(`Delete department "${dept.name}"?`)) return;
    this.api.deleteDepartment(dept.id).subscribe({ next: () => { this.snackBar.open('Deleted.', 'OK', { duration: 2000 }); this.load(); }, error: () => this.snackBar.open('Failed.', 'OK', { duration: 2000 }) });
  }
}
