import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { DoctorFormDialogComponent } from '../doctor-form-dialog/doctor-form-dialog.component';
import { ChangePasswordDialogComponent } from '../../../../shared/components/change-password-dialog/change-password-dialog.component';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatDialogModule, MatProgressSpinnerModule, MatSnackBarModule, MatSelectModule, DoctorFormDialogComponent, ChangePasswordDialogComponent],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Doctors</div>
          <div class="page-header__subtitle">{{ totalCount() }} registered doctors</div>
        </div>
        <div style="display:flex;gap:10px">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input placeholder="Search by name or specialization..." [(ngModel)]="searchTerm" (input)="onSearch()" />
          </div>
          <mat-select placeholder="Department" [(ngModel)]="selectedDept" (ngModelChange)="load()" class="filter-select" style="width:180px">
            <mat-option [value]="undefined">All Departments</mat-option>
            @for (d of departments(); track d.id) {
              <mat-option [value]="d.id">{{ d.name }}</mat-option>
            }
          </mat-select>
          <button class="btn btn--primary" (click)="openForm()">
            <mat-icon>person_add</mat-icon> Add Doctor
          </button>
        </div>
      </div>

      <!-- Doctor Cards Grid -->
      @if (loading() && doctors().length === 0) {
        <div class="loading-overlay"><mat-spinner diameter="32"/><p>Loading doctors...</p></div>
      } @else if (doctors().length === 0) {
        <div class="empty-state card"><mat-icon>medical_services</mat-icon><p>No doctors found</p></div>
      } @else {
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
          @for (doc of doctors(); track doc.id) {
            <div class="card card--glow" style="display:flex;flex-direction:column;gap:12px">
              <div style="display:flex;align-items:center;gap:12px">
                <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;flex-shrink:0">
                  {{ doc.firstName?.charAt(0) }}{{ doc.lastName?.charAt(0) }}
                </div>
                <div style="flex:1;min-width:0">
                  <div style="font-weight:700;font-size:14px">{{ doc.fullName }}</div>
                  <div style="font-size:12px;color:var(--primary-light)">{{ doc.specialization }}</div>
                </div>
                <span class="badge badge--gray">{{ doc.doctorCode }}</span>
              </div>

              <div style="display:flex;gap:8px;font-size:12px;color:var(--text-muted);flex-wrap:wrap">
                @if (doc.departmentName) { <span class="badge badge--info">{{ doc.departmentName }}</span> }
                @if (doc.experienceYears) { <span class="badge badge--gray">{{ doc.experienceYears }} yrs exp</span> }
                <span [class]="doc.isActive ? 'badge badge--success' : 'badge badge--danger'">{{ doc.isActive ? 'Active' : 'Inactive' }}</span>
              </div>

              <div style="font-size:12px;color:var(--text-secondary)">
                @if (doc.phone) { <div>📞 {{ doc.phone }}</div> }
                @if (doc.consultationFee) { <div>💰 ₹{{ doc.consultationFee }} / consultation</div> }
              </div>

              <div style="display:flex;gap:8px;margin-top:auto">
                <button class="btn btn--secondary btn--sm" style="flex:1" (click)="openForm(doc)">
                  <mat-icon style="font-size:16px">edit</mat-icon> Edit
                </button>
                @if (auth.hasRole('Admin')) {
                  <button class="btn btn--secondary btn--sm" (click)="openResetPassword(doc)" title="Reset Password">
                    <mat-icon style="font-size:16px">lock_reset</mat-icon>
                  </button>
                }
                <button class="btn btn--danger btn--sm" (click)="deleteDoctor(doc)">
                  <mat-icon style="font-size:16px">delete</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>

        <div style="display:flex;justify-content:center;margin-top:24px">
          <mat-paginator [length]="totalCount()" [pageSize]="pageSize" [pageSizeOptions]="[12,24,48]" (page)="onPage($event)" style="background:transparent"></mat-paginator>
        </div>
      }
    </div>
  `
})
export class DoctorListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  auth = inject(AuthService);

  doctors = signal<any[]>([]);
  departments = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  searchTerm = '';
  selectedDept?: string;
  page = 1;
  pageSize = 12;
  private searchTimer: any;

  ngOnInit() {
    this.api.getDepartments().subscribe(res => this.departments.set(res.data));
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.getDoctors(this.page, this.pageSize, this.searchTerm || undefined, this.selectedDept).subscribe({
      next: (res) => {
        const allDocs = res.data.items;
        this.doctors.set(allDocs.filter((d: any) => d.doctorCode !== 'DR-ADMIN'));
        this.totalCount.set(res.data.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch() { clearTimeout(this.searchTimer); this.searchTimer = setTimeout(() => { this.page = 1; this.load(); }, 400); }
  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm(doc?: any) {
    const ref = this.dialog.open(DoctorFormDialogComponent, { width: '90%', maxWidth: '720px', maxHeight: '90vh', data: doc });
    ref.afterClosed().subscribe(result => { if (result) this.load(); });
  }

  deleteDoctor(doc: any) {
    if (!confirm(`Remove Dr. ${doc.firstName} ${doc.lastName}?`)) return;
    this.api.deleteDoctor(doc.id).subscribe({
      next: () => { this.snackBar.open('Doctor removed.', 'OK', { duration: 2000 }); this.load(); },
      error: () => this.snackBar.open('Failed to delete.', 'OK', { duration: 2000 })
    });
  }

  openResetPassword(doc: any) {
    this.dialog.open(ChangePasswordDialogComponent, {
      width: '90%', maxWidth: '480px',
      data: { targetUserId: doc.userId, targetName: doc.fullName }
    });
  }
}
