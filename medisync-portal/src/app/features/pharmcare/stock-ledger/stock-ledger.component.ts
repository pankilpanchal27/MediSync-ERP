import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PharmCareService } from '../../../core/services/pharmcare.service';
import { StockAdjustmentFormDialogComponent } from './stock-adjustment-form-dialog/stock-adjustment-form-dialog.component';

@Component({
  selector: 'app-stock-ledger',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, CurrencyPipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Stock Ledger</h1>
          <p style="color:var(--text-muted)">Master view of all inventory batches, valuations, and manual adjustments.</p>
        </div>
        <button class="btn btn--primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Adjust Stock
        </button>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search by medicine or batch no..." style="width:100%">
          </div>
          <button class="btn btn--primary" style="padding:10px 24px" (click)="loadBatches()">Search</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Item & Batch</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Dates</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Stock Qty</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Cost Price</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Stock Value</th>
            </tr>
          </thead>
          <tbody>
            @for (b of batches; track b.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ b.medicineName }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">Batch: {{ b.batchNo }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:500;color:var(--text-muted)">Mfg: {{ b.mfgDate | date:'MMM yyyy' }}</div>
                  <div style="font-size:12px" [style.color]="b.isExpired ? 'var(--danger)' : 'var(--text-primary)'">Exp: {{ b.expiryDate | date:'MMM yyyy' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;font-size:16px" [style.color]="b.isLowStock ? 'var(--warning)' : 'var(--success)'">
                    {{ b.currentQty }}
                  </div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);font-weight:500;color:var(--text-muted)">
                  {{ b.purchasePrice | currency:'INR' }}
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);font-weight:600">
                  {{ (b.currentQty * b.purchasePrice) | currency:'INR' }}
                </td>
              </tr>
            }
            @if (batches.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No records found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StockLedgerComponent implements OnInit {
  batches: any[] = [];
  private dialog = inject(MatDialog);

  constructor(private api: PharmCareService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadBatches();
  }

  loadBatches() {
    this.api.getStockBatches().subscribe({
      next: (res: any) => {
        this.batches = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  openDialog() {
    const dialogRef = this.dialog.open(StockAdjustmentFormDialogComponent, { width: '600px', disableClose: true });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) this.loadBatches();
    });
  }
}
