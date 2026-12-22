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
  selector: 'app-patient-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit ? 'Edit Patient' : 'Register New Patient' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:65vh;overflow-y:auto">
      <form [formGroup]="form">
        <!-- Personal Info -->
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Personal Information</div>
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
            <mat-label>Date of Birth *</mat-label>
            <input matInput type="date" formControlName="dateOfBirth" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Age</mat-label>
            <input matInput type="number" formControlName="age" readonly style="color:var(--text-muted)" placeholder="Auto-calculated" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Blood Group</mat-label>
            <mat-select formControlName="bloodGroup">
              <mat-option [value]="null">Unknown</mat-option>
              <mat-option value="APos">A+</mat-option>
              <mat-option value="ANeg">A-</mat-option>
              <mat-option value="BPos">B+</mat-option>
              <mat-option value="BNeg">B-</mat-option>
              <mat-option value="ABPos">AB+</mat-option>
              <mat-option value="ABNeg">AB-</mat-option>
              <mat-option value="OPos">O+</mat-option>
              <mat-option value="ONeg">O-</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Gender *</mat-label>
            <mat-select formControlName="gender">
              <mat-option value="Male">Male</mat-option>
              <mat-option value="Female">Female</mat-option>
              <mat-option value="Other">Other</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="fill" style="grid-column:1/-1">
            <mat-label>Phone</mat-label>
            <input matInput formControlName="phone" />
          </mat-form-field>
          <mat-form-field appearance="fill" style="grid-column:1/-1">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" />
          </mat-form-field>
        </div>

        <!-- Address -->
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Address</div>
        <div class="form-grid form-grid--3col">
          <mat-form-field appearance="fill" style="grid-column:1/-1">
            <mat-label>Street Address</mat-label>
            <input matInput formControlName="address" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>City</mat-label>
            <input matInput formControlName="city" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>State</mat-label>
            <input matInput formControlName="state" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Pin Code</mat-label>
            <input matInput formControlName="pinCode" />
          </mat-form-field>
        </div>

        <!-- Emergency Contact -->
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Emergency Contact</div>
        <div class="form-grid form-grid--3col">
          <mat-form-field appearance="fill">
            <mat-label>Contact Name</mat-label>
            <input matInput formControlName="emergencyContactName" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Contact Phone</mat-label>
            <input matInput formControlName="emergencyContactPhone" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Relation</mat-label>
            <input matInput formControlName="emergencyContactRelation" />
          </mat-form-field>
        </div>

        <!-- Medical -->
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Medical History</div>
        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Known Allergies</mat-label>
            <textarea matInput formControlName="allergies" rows="2"></textarea>
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Chronic Conditions</mat-label>
            <textarea matInput formControlName="chronicConditions" rows="2"></textarea>
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit ? 'Update Patient' : 'Register Patient' }}
      </button>
    </div>
  `
})
export class PatientFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<PatientFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  isEdit = false;
  saving = signal(false);

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    dateOfBirth: ['', Validators.required],
    age: [{ value: '', disabled: true }],
    gender: ['Male', Validators.required],
    bloodGroup: [null],
    phone: [''],
    email: [''],
    address: [''],
    city: [''],
    state: [''],
    pinCode: [''],
    emergencyContactName: [''],
    emergencyContactPhone: [''],
    emergencyContactRelation: [''],
    allergies: [''],
    chronicConditions: ['']
  });

  ngOnInit() {
    this.isEdit = !!this.data;
    if (this.isEdit && this.data) {
      this.form.patchValue({
        ...this.data,
        dateOfBirth: this.data.dateOfBirth?.substring(0, 10),
        age: this.data.age
      });
    }

    this.form.get('dateOfBirth')?.valueChanges.subscribe(dob => {
      if (dob) {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        this.form.get('age')?.setValue(age >= 0 ? age : 0);
      } else {
        this.form.get('age')?.setValue('');
      }
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const call = this.isEdit
      ? this.api.updatePatient(this.data.id, this.form.value)
      : this.api.createPatient(this.form.value);

    call.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'Patient updated!' : 'Patient registered!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => { this.saving.set(false); this.snackBar.open(err.error?.message || 'Error saving patient.', 'OK', { duration: 3000 }); }
    });
  }

  close() { this.dialogRef.close(); }
}
