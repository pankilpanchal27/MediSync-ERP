import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

// ─── Form Dialog ─────────────────────────────────────────────────────────────
@Component({
  selector: 'app-store-manager-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatFormFieldModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ data ? 'Edit Store Manager' : 'Add Store Manager' }}</h2>
      <button (click)="dialogRef.close()"><mat-icon>close</mat-icon></button>
    </div>
    <mat-dialog-content style="padding:0 24px;max-height:70vh;overflow-y:auto">
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:0;padding:16px 0">
        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Full Name *</mat-label>
            <input matInput formControlName="fullName" placeholder="Jane Smith" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Email *</mat-label>
            <input matInput type="email" formControlName="email" placeholder="jane@medisync.com" />
          </mat-form-field>
          @if (!data) {
            <mat-form-field appearance="fill">
              <mat-label>Password *</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Min 6 characters" />
            </mat-form-field>
          }
          <mat-form-field appearance="fill">
            <mat-label>Phone</mat-label>
            <input matInput formControlName="phone" placeholder="+91 XXXXX XXXXX" />
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>
    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="dialogRef.close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="form.invalid || saving()">
        @if (saving()) { <mat-spinner diameter="16" style="margin:auto"/> } @else {
          <mat-icon>save</mat-icon> {{ data ? 'Update' : 'Create Account' }}
        }
      </button>
    </div>
  `
})
export class StoreManagerFormComponent {
  dialogRef = inject(MatDialogRef<StoreManagerFormComponent>);
  data = inject(MAT_DIALOG_DATA) as any;
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  saving = signal(false);

  form = this.fb.group({
    fullName: [this.data?.fullName || '', Validators.required],
    email: [this.data?.email || '', [Validators.required, Validators.email]],
    password: ['', this.data ? [] : [Validators.required, Validators.minLength(6)]],
    phone: [this.data?.phone || ''],
  });

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const payload = { ...this.form.value, role: 'Pharmacist' };

    const req = this.data
      ? this.http.put(`${environment.apiUrl}/auth/users/${this.data.id}`, payload)
      : this.http.post(`${environment.apiUrl}/auth/register`, payload);

    req.subscribe({
      next: () => { this.dialogRef.close(true); },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err?.error?.message || 'Failed to save', 'OK', { duration: 3000 });
      }
    });
  }
}

// ─── List Component ───────────────────────────────────────────────────────────
@Component({
  selector: 'app-store-managers',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule, MatTooltipModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Store Managers</div>
          <div class="page-header__subtitle">{{ managers().length }} registered managers</div>
        </div>
        <div style="display:flex;gap:10px">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input placeholder="Search managers..." [(ngModel)]="searchTerm" (input)="filter()" />
          </div>
          <button class="btn btn--primary" (click)="openForm()">
            <mat-icon>person_add</mat-icon> Add Manager
          </button>
        </div>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && filtered().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (filtered().length === 0) {
          <div class="empty-state">
            <mat-icon>manage_accounts</mat-icon>
            <p>No store managers found</p>
            <small>Add a manager to give them access to PharmCare</small>
          </div>
        } @else {
          <table mat-table [dataSource]="filtered()" style="width:100%">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Manager</th>
              <td mat-cell *matCellDef="let m">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px;flex-shrink:0">
                    {{ m.fullName?.charAt(0) }}
                  </div>
                  <div>
                    <div style="font-weight:600;font-size:13px">{{ m.fullName }}</div>
                    <div style="font-size:11px;color:var(--text-muted)">Store Manager</div>
                  </div>
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Contact</th>
              <td mat-cell *matCellDef="let m">
                <div style="font-size:13px">{{ m.email }}</div>
                <div style="font-size:11px;color:var(--text-muted)">{{ m.phone || '—' }}</div>
              </td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let m">
                <span [class]="m.isActive !== false ? 'badge badge--success' : 'badge badge--gray'">
                  {{ m.isActive !== false ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let m" style="text-align:right;display:flex;gap:6px;align-items:center;justify-content:flex-end;padding:8px 0">
                <button class="btn btn--secondary btn--sm" (click)="openForm(m)" matTooltip="Edit">
                  <mat-icon style="font-size:16px">edit</mat-icon>
                </button>
                <button class="btn btn--secondary btn--sm" (click)="toggleActive(m)" [matTooltip]="m.isActive !== false ? 'Deactivate' : 'Activate'">
                  <mat-icon style="font-size:16px">{{ m.isActive !== false ? 'person_off' : 'person' }}</mat-icon>
                </button>
                <button class="btn btn--danger btn--sm" (click)="deleteManager(m)" matTooltip="Delete">
                  <mat-icon style="font-size:16px">delete</mat-icon>
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          </table>
        }
      </div>
    </div>
  `
})
export class StoreManagersComponent implements OnInit {
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  cols = ['name', 'email', 'status', 'actions'];
  managers = signal<any[]>([]);
  filtered = signal<any[]>([]);
  loading = signal(true);
  searchTerm = '';

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.http.get<any>(`${environment.apiUrl}/auth/users?role=Pharmacist`).subscribe({
      next: (res) => {
        const list = res.data ?? res ?? [];
        this.managers.set(list);
        this.filtered.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filter() {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(this.managers().filter(m =>
      m.fullName?.toLowerCase().includes(term) || m.email?.toLowerCase().includes(term)
    ));
  }

  openForm(manager?: any) {
    const ref = this.dialog.open(StoreManagerFormComponent, { width: '640px', data: manager ?? null });
    ref.afterClosed().subscribe(result => { if (result) this.load(); });
  }

  toggleActive(m: any) {
    this.http.put(`${environment.apiUrl}/auth/users/${m.id}`, { ...m, isActive: !(m.isActive !== false) }).subscribe({
      next: () => { this.snackBar.open('Status updated', 'OK', { duration: 2000 }); this.load(); },
      error: () => this.snackBar.open('Failed to update', 'OK', { duration: 2000 })
    });
  }

  deleteManager(m: any) {
    if (!confirm(`Remove ${m.fullName} as store manager? This will delete their account.`)) return;
    this.http.delete(`${environment.apiUrl}/auth/users/${m.id}`).subscribe({
      next: () => { this.snackBar.open('Manager removed', 'OK', { duration: 2000 }); this.load(); },
      error: () => this.snackBar.open('Failed to remove', 'OK', { duration: 2000 })
    });
  }
}
