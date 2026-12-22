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
import { MediFlowService } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-batch-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>Add New Stock Batch</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Product Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Select Medicine</mat-label>
              <mat-select formControlName="medicineId">
                @for (m of medicines(); track m.id) {
                  <mat-option [value]="m.id">{{ m.name }} ({{ m.manufacturer }})</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Select Supplier</mat-label>
              <mat-select formControlName="supplierId">
                <mat-option [value]="null">-- None --</mat-option>
                @for (s of suppliers(); track s.id) {
                  <mat-option [value]="s.id">{{ s.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>

          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 12px">Batch Information</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Batch Number</mat-label>
              <input matInput formControlName="batchNo" placeholder="e.g. BATCH-2026-A1" style="text-transform:uppercase" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Quantity (Units)</mat-label>
              <input matInput type="number" formControlName="initialQty" placeholder="e.g. 500" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Manufacturing Date</mat-label>
              <input matInput type="date" formControlName="mfgDate" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Expiry Date</mat-label>
              <input matInput type="date" formControlName="expiryDate" />
            </mat-form-field>
          </div>

          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:24px 0 12px">Pricing</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Purchase Price</mat-label>
              <input matInput type="number" formControlName="purchasePrice" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Selling Price (MRP)</mat-label>
              <input matInput type="number" formControlName="sellingPrice" />
            </mat-form-field>
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Save Batch
      </button>
    </div>
  `
})
export class BatchFormDialogComponent implements OnInit {
  private api = inject(MediFlowService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<BatchFormDialogComponent>);

  saving = signal(false);
  loadingData = signal(true);
  medicines = signal<any[]>([]);
  suppliers = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    medicineId: ['', Validators.required],
    supplierId: [null],
    batchNo: ['', Validators.required],
    initialQty: [0, [Validators.required, Validators.min(1)]],
    mfgDate: ['', Validators.required],
    expiryDate: ['', Validators.required],
    purchasePrice: [0, [Validators.required, Validators.min(0.01)]],
    sellingPrice: [0, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit() {
    // Load medicines and suppliers for dropdowns
    this.api.getMedicines().subscribe({
      next: (mRes: any) => {
        this.medicines.set(mRes.data || []);
        this.api.getSuppliers().subscribe({
          next: (sRes: any) => {
            this.suppliers.set(sRes.data || []);
            this.loadingData.set(false);
          },
          error: () => this.loadingData.set(false)
        });
      },
      error: () => this.loadingData.set(false)
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields.', 'OK', { duration: 3000 });
      return;
    }
    
    this.saving.set(true);
    this.api.createBatch(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Stock Batch added successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err: any) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error adding stock batch.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
