import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MediFlowService, MedicineBatch } from '../../../core/services/mediflow.service';
import { BatchFormDialogComponent } from './batch-form-dialog/batch-form-dialog.component';

@Component({
  selector: 'app-stock-batches',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, CurrencyPipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Stock & Batches</h1>
          <p style="color:var(--text-muted)">Manage medicine batches, track expiry dates, and adjust stock quantities.</p>
        </div>
        <button class="btn btn--primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Add Batch
        </button>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2);align-items:center">
          <div style="font-size:14px;font-weight:500;color:var(--text-muted)">Filter:</div>
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" [checked]="lowStock" (change)="onLowStockChange($event)"> Low Stock
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" [checked]="nearExpiry" (change)="onNearExpiryChange($event)"> Near Expiry
          </label>
          <div style="flex:1"></div>
          <button class="btn btn--primary" (click)="loadBatches()" style="padding:8px 16px;font-size:13px">Refresh</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Medicine & Batch</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Dates</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Stock Qty</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Pricing (MRP)</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border);text-align:center">Alerts</th>
            </tr>
          </thead>
          <tbody>
            @for (b of batches; track b.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ b.medicineName }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ b.batchNo }} | Supp: {{ b.supplierName || 'N/A' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:500;color:var(--text-muted)">Mfg: {{ b.mfgDate | date:'MMM yyyy' }}</div>
                  <div style="font-size:12px" [style.color]="b.isExpired ? 'var(--danger)' : '#fff'">Exp: {{ b.expiryDate | date:'MMM yyyy' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;font-size:16px" [style.color]="b.isLowStock ? 'var(--warning)' : 'var(--success)'">
                    {{ b.currentQty }}
                  </div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600">{{ b.sellingPrice | currency:'INR' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">Cost: {{ b.purchasePrice | currency:'INR' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);text-align:center">
                  @if (b.isExpired) {
                    <span style="background:rgba(239,68,68,0.15);color:var(--danger);padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700">Expired</span>
                  }
                  @if (b.isLowStock) {
                    <span style="background:rgba(245,158,11,0.15);color:var(--warning);padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700">Low Stock</span>
                  }
                  @if (!b.isExpired && !b.isLowStock) {
                    <span style="color:var(--text-muted);font-size:12px">--</span>
                  }
                </td>
              </tr>
            }
            @if (batches.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No batches match the selected criteria.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StockBatchesComponent implements OnInit {
  batches: MedicineBatch[] = [];
  lowStock = false;
  nearExpiry = false;
  private dialog = inject(MatDialog);

  constructor(private api: MediFlowService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadBatches();
  }

  openDialog() {
    const dialogRef = this.dialog.open(BatchFormDialogComponent, {
      width: '600px',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadBatches();
    });
  }

  loadBatches() {
    this.api.getBatches(undefined, this.lowStock ? true : undefined, this.nearExpiry ? true : undefined).subscribe({
      next: (res: any) => {
        this.batches = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  onLowStockChange(event: any) {
    this.lowStock = event.target.checked;
    this.loadBatches();
  }

  onNearExpiryChange(event: any) {
    this.nearExpiry = event.target.checked;
    this.loadBatches();
  }
}
