import { Component, inject, signal, Inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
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
  selector: 'app-appointment-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, CurrencyPipe],
  template: `
    <div class="dialog-header">
      <h2>Book Appointment</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:65vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Appointment Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Patient *</mat-label>
              <mat-select formControlName="patientId">
                @for (p of patients(); track p.id) {
                  <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }} ({{ p.patientCode }})</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Doctor *</mat-label>
              <mat-select formControlName="doctorId">
                @for (d of doctors(); track d.id) {
                  <mat-option [value]="d.id">{{ d.firstName }} {{ d.lastName }} ({{ d.specialization }})</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Date & Time *</mat-label>
              <input matInput type="datetime-local" formControlName="appointmentDateTime" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Reason for Visit</mat-label>
              <input matInput formControlName="reason" />
            </mat-form-field>
            
            @if (form.get('consultationFee')?.value != null) {
              <div style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(0,168,120,0.05);border-radius:12px;border:1px solid rgba(0,168,120,0.15);margin-top:-8px;margin-bottom:20px">
                <div style="display:flex;align-items:center;gap:12px">
                  <mat-icon style="color:var(--success)">payments</mat-icon>
                  <div>
                    <div style="font-weight:600;font-size:14px">Consultation Fee</div>
                    <div style="font-size:12px;color:var(--text-muted)">Automatically collected at desk</div>
                  </div>
                </div>
                <div style="font-size:18px;font-weight:700;color:var(--success)">{{ form.get('consultationFee')?.value | currency:'INR' }}</div>
              </div>
            }
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Book Appointment
      </button>
    </div>
  `
})
export class AppointmentFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<AppointmentFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { }

  saving = signal(false);
  loadingData = signal(true);
  patients = signal<any[]>([]);
  doctors = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: ['', Validators.required],
    appointmentDateTime: ['', Validators.required],
    reason: [''],
    consultationFee: [null],
    isPaid: [true]
  });

  ngOnInit() {
    this.api.getPatients(1, 100).subscribe({
      next: (pRes) => {
        this.patients.set(pRes.data.items);
        this.api.getDoctors(1, 100).subscribe({
          next: (dRes) => {
            this.doctors.set(dRes.data.items);
            this.loadingData.set(false);

            // Listen to doctor changes to update fee
            this.form.get('doctorId')?.valueChanges.subscribe(docId => {
              const selectedDoctor = this.doctors().find(d => d.id === docId);
              if (selectedDoctor && selectedDoctor.consultationFee != null) {
                this.form.patchValue({ consultationFee: selectedDoctor.consultationFee });
              }
            });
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

    this.api.createAppointment(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Appointment booked!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error booking appointment.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
