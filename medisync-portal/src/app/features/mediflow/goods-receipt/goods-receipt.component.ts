import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService, PurchaseOrder } from '../../../core/services/mediflow.service';
import { GoodsReceiptFormDialogComponent } from './goods-receipt-form-dialog/goods-receipt-form-dialog.component';

@Component({
  selector: 'app-goods-receipt',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, CurrencyPipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Goods Receipt (GRN)</h1>
          <p style="color:var(--text-muted)">Receive inventory from sent Purchase Orders and update stock ledger.</p>
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search by PO Number..." style="width:100%">
          </div>
          <button class="btn btn--primary" style="padding:10px 24px" (click)="loadSentPOs()">Search Sent POs</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">PO Details</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Supplier</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Items to Receive</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Status</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (po of pos; track po.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ po.poNumber }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">Expected: {{ po.expectedDeliveryDate | date:'mediumDate' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:500">
                  {{ po.supplierName }}
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600">{{ po.items.length }} items</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <span [style.background]="po.status === 'PartiallyReceived' ? 'rgba(255,193,7,0.15)' : 'rgba(88,166,255,0.15)'"
                        [style.color]="po.status === 'PartiallyReceived' ? 'var(--warning)' : 'var(--info)'"
                        style="padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">
                    {{ po.status === 'Ordered' ? 'Awaiting Delivery' : (po.status === 'PartiallyReceived' ? 'Partially Received' : po.status) }}
                  </span>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <button class="btn btn--primary" style="padding:8px 12px;font-size:12px" (click)="receivePO(po)">
                    Receive Goods
                  </button>
                </td>
              </tr>
            }
            @if (pos.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No pending deliveries found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class GoodsReceiptComponent implements OnInit {
  pos: PurchaseOrder[] = [];
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  constructor(private api: MediFlowService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadSentPOs();
  }

  loadSentPOs() {
    this.api.getPurchaseOrders().subscribe({
      next: (res: any) => {
        const allPos = res.data || [];
        // Only show POs that haven't been fully received yet
        this.pos = allPos.filter((p: any) => p.status === 'Ordered' || p.status === 'PartiallyReceived');
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  receivePO(po: PurchaseOrder) {
    const dialogRef = this.dialog.open(GoodsReceiptFormDialogComponent, {
      width: '800px',
      data: po,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadSentPOs();
    });
  }
}
