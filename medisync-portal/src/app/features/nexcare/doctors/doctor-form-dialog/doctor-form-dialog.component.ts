import { Component, Inject, OnInit, inject, signal } from '@angular/core';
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
  selector: 'app-doctor-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit ? 'Edit Doctor Profile' : 'Register New Doctor' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:65vh;overflow-y:auto">
      <form [formGroup]="form">
        <div class="form-grid form-grid--2col" style="margin-top:10px">
          <mat-form-field appearance="fill">
            <mat-label>First Name *</mat-label>
            <input matInput formControlName="firstName" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Last Name *</mat-label>
            <input matInput formControlName="lastName" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Department *</mat-label>
            <mat-select formControlName="departmentId">
              @for (dept of departments(); track dept.id) {
                <mat-option [value]="dept.id">{{ dept.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Specialization *</mat-label>
            <input matInput formControlName="specialization" placeholder="e.g. Cardiologist" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Qualification</mat-label>
            <input matInput formControlName="qualification" placeholder="e.g. MD, MBBS" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>License Number</mat-label>
            <input matInput formControlName="licenseNumber" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Years of Experience</mat-label>
            <input matInput type="number" formControlName="experienceYears" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Consultation Fee (₹) *</mat-label>
            <input matInput type="number" formControlName="consultationFee" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Phone</mat-label>
            <input matInput formControlName="phone" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Email *</mat-label>
            <input matInput type="email" formControlName="email" />
          </mat-form-field>

          @if (!isEdit) {
            <mat-form-field appearance="fill" style="grid-column: 1 / -1">
              <mat-label>Password *</mat-label>
              <input matInput type="password" formControlName="password" />
            </mat-form-field>
          }
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit ? 'Update Profile' : 'Register Doctor' }}
      </button>
    </div>
  `
})
export class DoctorFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<DoctorFormDialogComponent>);

  isEdit = false;
  saving = signal(false);
  departments = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    departmentId: ['', Validators.required],
    specialization: ['', Validators.required],
    qualification: [''],
    licenseNumber: [''],
    experienceYears: [null],
    phone: [''],
    email: ['', [Validators.required, Validators.email]],
    consultationFee: [0, [Validators.required, Validators.min(0)]]
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.isEdit = !!this.data;
    
    // Load departments
    this.api.getDepartments().subscribe(res => {
      this.departments.set(res.data);
    });

    if (this.isEdit && this.data) {
      this.form.patchValue({
        ...this.data
      });
    } else {
      this.form.addControl('password', this.fb.control('', [Validators.required, Validators.minLength(6)]));
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);

    const call = this.isEdit
      ? this.api.updateDoctor(this.data.id, this.form.value)
      : this.api.createDoctor(this.form.value);

    call.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'Profile updated!' : 'Doctor registered successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error saving doctor details.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
