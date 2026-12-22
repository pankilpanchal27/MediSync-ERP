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
  selector: 'app-radiology-report-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isViewMode() ? 'View Radiology Report' : 'Submit Radiology Report' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      <form [formGroup]="form">
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Report Details for Order #{{ data.orderNumber }}</div>
        
        <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
          <mat-label>Scan Result / Findings</mat-label>
          <textarea matInput formControlName="result" rows="4" placeholder="Enter detailed scan findings..."></textarea>
        </mat-form-field>
        
        <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
          <mat-label>Impression / Interpretation</mat-label>
          <textarea matInput formControlName="interpretation" rows="3" placeholder="Overall impression..."></textarea>
        </mat-form-field>

        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Abnormal Flag</mat-label>
            <mat-select formControlName="isAbnormal">
              <mat-option [value]="false">Normal</mat-option>
              <mat-option [value]="true">Abnormal</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Additional Remarks</mat-label>
            <input matInput formControlName="remarks" />
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">{{ isViewMode() ? 'Close' : 'Cancel' }}</button>
      @if (!isViewMode()) {
        <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid">
          @if (saving()) { <mat-spinner diameter="16" /> }
          Submit Report
        </button>
      }
    </div>
  `
})
export class RadiologyReportDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<RadiologyReportDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  saving = signal(false);
  isViewMode = signal(false);

  form!: FormGroup;

  ngOnInit() {
    this.isViewMode.set(!!this.data.report);

    this.form = this.fb.group({
      result: [{ value: '', disabled: this.isViewMode() }, Validators.required],
      interpretation: [{ value: '', disabled: this.isViewMode() }],
      isAbnormal: [{ value: false, disabled: this.isViewMode() }, Validators.required],
      remarks: [{ value: '', disabled: this.isViewMode() }]
    });

    if (this.isViewMode()) {
      this.form.patchValue({
        result: this.data.report.result,
        interpretation: this.data.report.interpretation,
        isAbnormal: this.data.report.isAbnormal,
        remarks: this.data.report.remarks
      });
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    
    this.api.addRadiologyReport(this.data.id, this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Radiology report submitted!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error submitting report.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
