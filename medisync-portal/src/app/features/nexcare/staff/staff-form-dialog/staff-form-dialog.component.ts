import { Component, inject, signal, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-staff-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit ? 'Edit Staff Member' : 'Add New Staff' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px 24px 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Personal Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>First Name *</mat-label>
              <input matInput formControlName="firstName" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Last Name *</mat-label>
              <input matInput formControlName="lastName" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" />
            </mat-form-field>
          </div>

          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 12px">Employment Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Department *</mat-label>
              <mat-select formControlName="departmentId">
                @for (d of departments(); track d.id) {
                  <mat-option [value]="d.id">{{ d.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Designation *</mat-label>
              <input matInput formControlName="designation" placeholder="e.g. Senior Nurse" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Qualification</mat-label>
              <input matInput formControlName="qualification" placeholder="e.g. B.Sc Nursing" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Joining Date *</mat-label>
              <input matInput type="date" formControlName="joiningDate" />
            </mat-form-field>
            
            <mat-form-field appearance="fill">
              <mat-label>Shift *</mat-label>
              <mat-select formControlName="shift">
                <mat-option value="Morning">Morning</mat-option>
                <mat-option value="Afternoon">Afternoon</mat-option>
                <mat-option value="Night">Night</mat-option>
                <mat-option value="Rotating">Rotating</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Salary (₹)</mat-label>
              <input matInput type="number" formControlName="salary" />
            </mat-form-field>
          </div>

          @if (!isEdit) {
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 12px">System Access</div>
            <div class="form-grid form-grid--2col">
              @if (isDepartmentLoginEnabled) {
                <mat-form-field appearance="fill" style="grid-column: 1 / -1">
                  <mat-label>Login Password</mat-label>
                  <input matInput type="text" formControlName="password" placeholder="Default: MediSync@123" />
                  <mat-hint>This department has system login enabled. Set a password or leave blank for the default.</mat-hint>
                </mat-form-field>
              } @else {
                <div style="grid-column: 1 / -1; font-size: 13px; color: var(--text-muted); padding: 8px 12px; background: rgba(0,0,0,0.02); border-radius: 6px;">
                  The selected department does not have staff login enabled.
                </div>
              }
            </div>
          }
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit ? 'Update Staff' : 'Add Staff' }}
      </button>
    </div>
  `
})
export class StaffFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<StaffFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  isEdit = false;
  saving = signal(false);
  loadingData = signal(true);
  departments = signal<any[]>([]);

  get isDepartmentLoginEnabled(): boolean {
    const deptId = this.form.get('departmentId')?.value;
    if (!deptId) return false;
    const dept = this.departments().find(d => d.id === deptId);
    return dept?.isLoginEnabled || false;
  }

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    departmentId: ['', Validators.required],
    designation: ['', Validators.required],
    qualification: [''],
    phone: [''],
    email: ['', Validators.email],
    joiningDate: [new Date().toISOString().split('T')[0], Validators.required],
    shift: ['Morning', Validators.required],
    salary: [null],
    password: ['']
  });

  ngOnInit() {
    this.isEdit = !!this.data;
    if (this.isEdit && this.data) {
      this.form.patchValue({
        ...this.data,
        joiningDate: this.data.joiningDate ? this.data.joiningDate.substring(0, 10) : ''
      });
      // Remove password validation for edit
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
    }

    this.api.getDepartments().subscribe({
      next: (dRes) => {
        this.departments.set(dRes.data);
        this.loadingData.set(false);
      },
      error: () => this.loadingData.set(false)
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    
    const call = this.isEdit
      ? this.api.updateStaff(this.data.id, this.form.value)
      : this.api.createStaff(this.form.value);

    call.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'Staff updated!' : 'Staff created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error saving staff.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
