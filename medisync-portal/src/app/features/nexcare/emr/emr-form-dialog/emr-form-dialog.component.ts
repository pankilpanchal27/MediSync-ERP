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
import { AuthService } from '../../../../core/services/auth.service';
import { NexCareRoleService } from '../../../../core/services/nexcare-role.service';

@Component({
  selector: 'app-emr-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit ? 'Edit EMR Record' : 'New EMR Record' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Patient & Doctor</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Patient *</mat-label>
              <mat-select formControlName="patientId">
                @for (p of patients(); track p.id) {
                  <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            @if (userRole() === 'Doctor') {
              <mat-form-field appearance="fill">
                <mat-label>Doctor</mat-label>
                <input matInput [value]="doctorName()" readonly />
              </mat-form-field>
            } @else {
              <mat-form-field appearance="fill">
                <mat-label>Doctor *</mat-label>
                <mat-select formControlName="doctorId">
                  @for (d of doctors(); track d.id) {
                    <mat-option [value]="d.id">{{ d.firstName }} {{ d.lastName }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            }
          </div>

          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Vitals</div>
          <div class="form-grid form-grid--3col">
            <mat-form-field appearance="fill"><mat-label>Weight (kg)</mat-label><input matInput type="number" formControlName="weightKg" /></mat-form-field>
            <mat-form-field appearance="fill"><mat-label>Height (cm)</mat-label><input matInput type="number" formControlName="heightCm" /></mat-form-field>
            <mat-form-field appearance="fill"><mat-label>Temp (°C)</mat-label><input matInput type="number" formControlName="temperatureCelsius" /></mat-form-field>
            <mat-form-field appearance="fill"><mat-label>Blood Pressure</mat-label><input matInput formControlName="bloodPressure" placeholder="120/80" /></mat-form-field>
            <mat-form-field appearance="fill"><mat-label>Pulse Rate</mat-label><input matInput type="number" formControlName="pulseRate" /></mat-form-field>
            <mat-form-field appearance="fill"><mat-label>O2 Sat (%)</mat-label><input matInput type="number" formControlName="oxygenSaturation" /></mat-form-field>
          </div>

          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Clinical Notes</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Chief Complaint</mat-label>
              <input matInput formControlName="chiefComplaint" />
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Symptoms</mat-label>
              <textarea matInput formControlName="symptoms" rows="2"></textarea>
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Diagnosis</mat-label>
              <textarea matInput formControlName="diagnosis" rows="2"></textarea>
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Treatment Plan</mat-label>
              <textarea matInput formControlName="treatmentPlan" rows="3"></textarea>
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Clinical Notes</mat-label>
              <textarea matInput formControlName="clinicalNotes" rows="2"></textarea>
            </mat-form-field>
          </div>
          
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Follow Up</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Follow Up Date</mat-label>
              <input matInput type="date" formControlName="followUpDate" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Instructions</mat-label>
              <input matInput formControlName="followUpInstructions" />
            </mat-form-field>
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit ? 'Update Record' : 'Save Record' }}
      </button>
    </div>
  `
})
export class EmrFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private auth = inject(AuthService);
  private roleService = inject(NexCareRoleService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<EmrFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  isEdit = false;
  saving = signal(false);
  loadingData = signal(true);
  patients = signal<any[]>([]);
  doctors = signal<any[]>([]);
  userRole = signal<string>('');
  doctorName = signal<string>('');

  form: FormGroup = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: ['', Validators.required],
    chiefComplaint: [''],
    symptoms: [''],
    diagnosis: [''],
    treatmentPlan: [''],
    clinicalNotes: [''],
    weightKg: [null],
    heightCm: [null],
    bloodPressure: [''],
    temperatureCelsius: [null],
    pulseRate: [null],
    respiratoryRate: [null],
    oxygenSaturation: [null],
    bloodSugar: [''],
    followUpInstructions: [''],
    followUpDate: [null]
  });

  ngOnInit() {
    this.isEdit = !!this.data;
    if (this.isEdit && this.data) {
      this.form.patchValue({
        ...this.data,
        followUpDate: this.data.followUpDate ? this.data.followUpDate.substring(0, 10) : null
      });
    }

    const currentUser = this.auth.currentUser();
    this.userRole.set(this.roleService.activeRole());

    if (this.userRole() === 'Doctor') {
      this.form.get('doctorId')?.clearValidators();
      this.form.get('doctorId')?.updateValueAndValidity();
    }

    this.api.getPatients(1, 100).subscribe({
      next: (pRes) => {
        this.patients.set(pRes.data.items);
        this.api.getDoctors(1, 100).subscribe({
          next: (dRes) => {
            const docs = dRes.data.items;
            this.doctors.set(docs);

            // Auto-select doctor if logged in as a Doctor
            if (this.userRole() === 'Doctor' && currentUser && !this.isEdit) {
              this.api.getDoctorByUserId(currentUser.id).subscribe({
                next: (docRes) => {
                  const myDoctorRecord = docRes.data;
                  if (myDoctorRecord) {
                    this.form.patchValue({ doctorId: myDoctorRecord.id });
                    this.doctorName.set(`Dr. ${myDoctorRecord.firstName} ${myDoctorRecord.lastName}`);
                  } else {
                    this.doctorName.set(currentUser.fullName);
                  }
                  this.loadingData.set(false);
                },
                error: () => {
                  this.doctorName.set(currentUser.fullName);
                  this.loadingData.set(false);
                }
              });
            } else if (this.isEdit) {
              // Set the doctor name for display in edit mode if they are a doctor
              this.api.getDoctor(this.data.doctorId).subscribe({
                next: (docRes) => {
                  const doc = docRes.data;
                  if (doc) this.doctorName.set(`Dr. ${doc.firstName} ${doc.lastName}`);
                  this.loadingData.set(false);
                },
                error: () => this.loadingData.set(false)
              });
            } else {
              this.loadingData.set(false);
            }
          },
          error: () => this.loadingData.set(false)
        });
      },
      error: () => this.loadingData.set(false)
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    
    const call = this.isEdit
      ? this.api.updateEMR(this.data.id, this.form.value)
      : this.api.createEMR(this.form.value);

    call.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'EMR Record updated!' : 'EMR Record saved!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error saving EMR record.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
