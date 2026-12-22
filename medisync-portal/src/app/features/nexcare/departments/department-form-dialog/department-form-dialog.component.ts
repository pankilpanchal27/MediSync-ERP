import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-department-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit ? 'Edit Department' : 'Create New Department' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px 24px 24px;max-height:65vh;overflow-y:auto">
      <form [formGroup]="form">
        <div class="form-grid form-grid--2col" style="margin-top:10px">
          <mat-form-field appearance="fill" style="grid-column: 1 / -1">
            <mat-label>Department Name *</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Cardiology" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Location</mat-label>
            <input matInput formControlName="location" placeholder="e.g. Block A, 3rd Floor" />
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Contact Phone</mat-label>
            <input matInput formControlName="phone" />
          </mat-form-field>

          <mat-form-field appearance="fill" style="grid-column: 1 / -1">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3"></textarea>
          </mat-form-field>
        </div>

        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 16px">System Settings</div>
        <div class="form-grid form-grid--2col">
          <div style="grid-column: 1 / -1; margin-bottom: 16px;">
            <mat-slide-toggle formControlName="isLoginEnabled" color="primary">Enable staff login for this department</mat-slide-toggle>
          </div>
          
          @if (form.get('isLoginEnabled')?.value) {
            <mat-form-field appearance="fill" style="grid-column: 1 / -1">
              <mat-label>System Role</mat-label>
              <mat-select formControlName="systemRole">
                <mat-option [value]="null">None</mat-option>
                <mat-option value="Receptionist">Receptionist</mat-option>
                <mat-option value="LabTechnician">Lab Technician</mat-option>
              </mat-select>
              <mat-hint>Staff added to this department will automatically be granted this role.</mat-hint>
            </mat-form-field>
          }
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit ? 'Update Department' : 'Create Department' }}
      </button>
    </div>
  `
})
export class DepartmentFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<DepartmentFormDialogComponent>);

  isEdit = false;
  saving = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    location: [''],
    phone: [''],
    isLoginEnabled: [false],
    systemRole: [null]
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.isEdit = !!this.data;
    if (this.isEdit && this.data) {
      this.form.patchValue(this.data);
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);

    const call = this.isEdit
      ? this.api.updateDepartment(this.data.id, this.form.value)
      : this.api.createDepartment(this.form.value);

    call.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'Department updated successfully!' : 'Department created successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error saving department details.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
