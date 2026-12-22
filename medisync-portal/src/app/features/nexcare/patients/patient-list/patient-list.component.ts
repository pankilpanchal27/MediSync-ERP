import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { NexCareRoleService } from '../../../../core/services/nexcare-role.service';
import { PatientFormDialogComponent } from '../patient-form-dialog/patient-form-dialog.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatDialogModule, MatMenuModule, MatProgressSpinnerModule, MatSnackBarModule, MatTooltipModule, DatePipe],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Patients</div>
          <div class="page-header__subtitle">{{ totalCount() }} registered patients</div>
        </div>
          <div style="display:flex;gap:10px">
            <div class="search-box">
              <mat-icon>search</mat-icon>
              <input placeholder="Search by name, code, phone..." [(ngModel)]="searchTerm" (input)="onSearch()" />
            </div>
            @if (roleService.canDo('managePatients')) {
              <button class="btn btn--primary" (click)="openForm()">
                <mat-icon>person_add</mat-icon> Register Patient
              </button>
            }
          </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && patients().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/><p>Loading patients...</p></div>
        } @else if (patients().length === 0) {
          <div class="empty-state">
            <mat-icon>people_outline</mat-icon>
            <p>No patients found</p>
            <small>Register a new patient to get started</small>
          </div>
        } @else {
          <table mat-table [dataSource]="patients()" style="width:100%">
            <ng-container matColumnDef="patientCode">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Code</th>
              <td mat-cell *matCellDef="let p" style="text-align:center">
                <span class="badge badge--primary">{{ p.patientCode }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:32px"></div>
                  <div>Patient</div>
                </div>
              </th>
              <td mat-cell *matCellDef="let p">
                <div style="display:flex;align-items:center;gap:10px">
                  <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0">
                    {{ p.firstName?.charAt(0) }}{{ p.lastName?.charAt(0) }}
                  </div>
                  <div>
                    <div style="font-weight:600;font-size:13px">{{ p.firstName }} {{ p.lastName }}</div>
                    <div style="font-size:11px;color:var(--text-muted)">{{ p.age }} yrs · {{ p.gender }}</div>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="contact">
              <th mat-header-cell *matHeaderCellDef>Contact</th>
              <td mat-cell *matCellDef="let p">
                <div style="font-size:13px">{{ p.phone || '—' }}</div>
                <div style="font-size:11px;color:var(--text-muted)">{{ p.email || '' }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="bloodGroup">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Blood</th>
              <td mat-cell *matCellDef="let p" style="text-align:center">
                <span class="badge badge--danger">{{ p.bloodGroup?.replace('Pos', '+')?.replace('Neg', '-') || '—' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="city">
              <th mat-header-cell *matHeaderCellDef>City</th>
              <td mat-cell *matCellDef="let p">{{ p.city || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Status</th>
              <td mat-cell *matCellDef="let p" style="text-align:center">
                <span [class]="p.isActive ? 'badge badge--success' : 'badge badge--danger'">
                  {{ p.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="registered">
              <th mat-header-cell *matHeaderCellDef>Registered</th>
              <td mat-cell *matCellDef="let p" style="font-size:12px;color:var(--text-muted)">
                {{ p.createdAt | date:'d MMM yyyy' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef style="text-align:center">Actions</th>
              <td mat-cell *matCellDef="let p" style="text-align:center">
                <button [routerLink]="['/nexcare/patients', p.id]" class="btn btn--secondary btn--sm" matTooltip="View Details">
                  <mat-icon style="font-size:16px">visibility</mat-icon>
                </button>
                @if (roleService.canDo('managePatients')) {
                  <button class="btn btn--secondary btn--sm" (click)="openForm(p)" matTooltip="Edit" style="margin:0 4px">
                    <mat-icon style="font-size:16px">edit</mat-icon>
                  </button>
                  <button class="btn btn--danger btn--sm" (click)="deletePatient(p)" matTooltip="Delete">
                    <mat-icon style="font-size:16px">delete</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <mat-paginator
            [length]="totalCount()"
            [pageSize]="pageSize"
            [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)"
            style="background:transparent;border-top:1px solid var(--border)">
          </mat-paginator>
        }
      </div>
    </div>
  `
})
export class PatientListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  roleService = inject(NexCareRoleService);

  displayedColumns = ['patientCode', 'name', 'contact', 'bloodGroup', 'city', 'status', 'registered', 'actions'];
  patients = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  searchTerm = '';
  page = 1;
  pageSize = 20;
  private searchTimer: any;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getPatients(this.page, this.pageSize, this.searchTerm || undefined).subscribe({
      next: (res) => { this.patients.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSearch() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.page = 1; this.load(); }, 400);
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm(patient?: any) {
    const ref = this.dialog.open(PatientFormDialogComponent, { width: '90%', maxWidth: '720px', maxHeight: '90vh', data: patient });
    ref.afterClosed().subscribe(result => { if (result) this.load(); });
  }

  deletePatient(patient: any) {
    if (!confirm(`Delete patient "${patient.firstName} ${patient.lastName}"?`)) return;
    this.api.deletePatient(patient.id).subscribe({
      next: () => { this.snackBar.open('Patient deleted.', 'OK', { duration: 3000 }); this.load(); },
      error: () => this.snackBar.open('Failed to delete patient.', 'OK', { duration: 3000 })
    });
  }
}
