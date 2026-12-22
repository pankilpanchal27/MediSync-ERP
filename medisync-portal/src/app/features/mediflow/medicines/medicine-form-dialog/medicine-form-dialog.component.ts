import { Component, inject, signal, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-medicine-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ data ? 'Edit Medicine' : 'Add New Medicine' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      <form [formGroup]="form">
        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Basic Information</div>
        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Medicine Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Paracetamol 500mg" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Generic Name</mat-label>
            <input matInput formControlName="genericName" placeholder="e.g. Acetaminophen" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Category</mat-label>
            <mat-select formControlName="category">
              <mat-option value="Tablet">Tablet</mat-option>
              <mat-option value="Syrup">Syrup</mat-option>
              <mat-option value="Injection">Injection</mat-option>
              <mat-option value="Ointment">Ointment</mat-option>
              <mat-option value="Capsule">Capsule</mat-option>
              <mat-option value="Drops">Drops</mat-option>
              <mat-option value="Other">Other</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Manufacturer</mat-label>
            <input matInput formControlName="manufacturer" placeholder="e.g. Sun Pharma" />
          </mat-form-field>
          <mat-form-field appearance="fill" style="grid-column:1/-1">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="2"></textarea>
          </mat-form-field>
        </div>

        <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 12px">Billing & Tax</div>
        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Unit (e.g. Tab, Strip, Bottle, Injection)</mat-label>
            <input matInput formControlName="unit" placeholder="e.g. Strip" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>HSN Code</mat-label>
            <input matInput formControlName="hsnCode" placeholder="e.g. 3004" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>GST Rate (%)</mat-label>
            <mat-select formControlName="gstRate">
              <mat-option [value]="0">0%</mat-option>
              <mat-option [value]="5">5%</mat-option>
              <mat-option [value]="12">12%</mat-option>
              <mat-option [value]="18">18%</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ data ? 'Update Medicine' : 'Save Medicine' }}
      </button>
    </div>
  `
})
export class MedicineFormDialogComponent {
  private api = inject(MediFlowService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<MedicineFormDialogComponent>);
  public data = inject(MAT_DIALOG_DATA, { optional: true });

  saving = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    genericName: [''],
    category: ['Tablet', Validators.required],
    manufacturer: ['', Validators.required],
    description: [''],
    unit: ['Strip', Validators.required],
    hsnCode: ['3004', Validators.required],
    gstRate: [12, Validators.required],
    isActive: [true]
  });

  ngOnInit() {
    if (this.data) {
      this.form.patchValue(this.data);
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields.', 'OK', { duration: 3000 });
      return;
    }
    
    this.saving.set(true);
    
    if (this.data && this.data.id) {
      this.api.updateMedicine(this.data.id, this.form.value).subscribe({
        next: () => {
          this.snackBar.open('Medicine updated successfully!', 'OK', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err: any) => { 
          this.saving.set(false); 
          this.snackBar.open(err.error?.message || 'Error updating medicine.', 'OK', { duration: 3000 }); 
        }
      });
    } else {
      this.api.createMedicine(this.form.value).subscribe({
        next: () => {
          this.snackBar.open('Medicine added successfully!', 'OK', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err: any) => { 
          this.saving.set(false); 
          this.snackBar.open(err.error?.message || 'Error adding medicine.', 'OK', { duration: 3000 }); 
        }
      });
    }
  }

  close() { this.dialogRef.close(); }
}
