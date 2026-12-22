import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PharmCareService } from '../../../../core/services/pharmcare.service';

@Component({
  selector: 'app-stock-adjustment-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>Adjust Stock</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <div style="background:rgba(255,165,0,0.05);border-left:3px solid var(--warning);padding:12px 16px;border-radius:4px;margin-bottom:24px;font-size:13px;color:var(--text-muted)">
          Use this form to manually adjust inventory quantities (e.g. for damages, loss, or audits). <strong>Positive</strong> quantities add stock, <strong>Negative</strong> quantities remove stock.
        </div>
        <form [formGroup]="form">
          <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
            <mat-label>Select Batch</mat-label>
            <mat-select formControlName="batchId">
              @for (b of batches(); track b.id) {
                <mat-option [value]="b.id">{{ b.medicineName }} - {{ b.batchNo }} (Qty: {{ b.currentQty }})</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Adjustment Quantity</mat-label>
              <input matInput type="number" formControlName="qtyAdjusted" placeholder="-5 or +10" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Reason</mat-label>
              <mat-select formControlName="reason">
                <mat-option value="DamageOrExpiry">Damage / Expiry</mat-option>
                <mat-option value="StockCorrection">Stock Correction</mat-option>
                <mat-option value="Return">Return to Supplier</mat-option>
                <mat-option value="Other">Other</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Submit Adjustment
      </button>
    </div>
  `
})
export class StockAdjustmentFormDialogComponent implements OnInit {
  private api = inject(PharmCareService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<StockAdjustmentFormDialogComponent>);

  form!: FormGroup;
  saving = signal(false);
  loadingData = signal(true);
  batches = signal<any[]>([]);

  ngOnInit() {
    this.form = this.fb.group({
      batchId: ['', Validators.required],
      qtyAdjusted: [0, [Validators.required, Validators.pattern(/^-?\d+$/)]],
      reason: ['', Validators.required]
    });

    this.api.getStockBatches().subscribe({
      next: (res: any) => {
        this.batches.set(res.data || []);
        this.loadingData.set(false);
      },
      error: () => this.loadingData.set(false)
    });
  }

  save() {
    if (this.form.invalid) return;
    if (this.form.value.qtyAdjusted === 0) {
      this.snackBar.open('Adjustment quantity cannot be 0.', 'OK', { duration: 3000 });
      return;
    }
    
    this.saving.set(true);
    const payload = {
      batchId: this.form.value.batchId,
      quantityChange: Number(this.form.value.qtyAdjusted),
      reason: this.form.value.reason,
      adjustedBy: 'System Administrator' // Hardcoded for now, should come from auth service
    };
    
    this.api.adjustStock(payload).subscribe({
      next: () => {
        this.snackBar.open('Stock adjusted successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err: any) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error adjusting stock.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
