import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PurchaseOrder } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-purchase-order-view-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, DatePipe, CurrencyPipe],
  template: `
    <div class="dialog-header">
      <h2>Purchase Order Details</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:24px;max-height:75vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;margin-bottom:24px">
        <div>
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600">PO Number</div>
          <div style="font-size:18px;font-weight:700;color:var(--text-primary)">{{ po.poNumber }}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600">Status</div>
          <span [style.background]="po.status === 'Draft' ? 'var(--border)' : po.status === 'Ordered' ? 'rgba(88,166,255,0.15)' : po.status === 'PartiallyReceived' ? 'rgba(255,193,7,0.15)' : po.status === 'Cancelled' ? 'rgba(248,81,73,0.15)' : 'rgba(46,160,67,0.15)'"
                [style.color]="po.status === 'Draft' ? 'var(--text-muted)' : po.status === 'Ordered' ? 'var(--info)' : po.status === 'PartiallyReceived' ? 'var(--warning)' : po.status === 'Cancelled' ? 'var(--danger)' : 'var(--success)'"
                style="padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600;display:inline-block;margin-top:4px">
            {{ po.status === 'PartiallyReceived' ? 'Partially Received' : po.status }}
          </span>
        </div>
      </div>

      <div style="display:flex;gap:32px;margin-bottom:24px;padding:16px;background:var(--bg-card-2);border-radius:12px;border:1px solid var(--border)">
        <div>
          <div style="font-size:12px;color:var(--text-muted);font-weight:600;margin-bottom:4px">Supplier</div>
          <div style="font-size:14px;font-weight:600;color:var(--text-primary)">{{ po.supplierName }}</div>
        </div>
        <div>
          <div style="font-size:12px;color:var(--text-muted);font-weight:600;margin-bottom:4px">Order Date</div>
          <div style="font-size:14px;font-weight:500;color:var(--text-primary)">{{ po.orderDate | date:'mediumDate' }}</div>
        </div>
        @if (po.expectedDeliveryDate) {
          <div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;margin-bottom:4px">Expected Delivery</div>
            <div style="font-size:14px;font-weight:500;color:var(--text-primary)">{{ po.expectedDeliveryDate | date:'mediumDate' }}</div>
          </div>
        }
      </div>

      <div style="font-size:14px;font-weight:600;margin-bottom:12px;color:var(--text-muted)">ORDER ITEMS ({{ po.items.length }})</div>
      <table style="width:100%;border-collapse:collapse;text-align:left;font-size:13px;border:1px solid var(--border);border-radius:8px">
        <thead style="background:var(--bg-card-2)">
          <tr>
            <th style="padding:12px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:600">Medicine</th>
            <th style="padding:12px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:600;text-align:right">Qty Ordered</th>
            <th style="padding:12px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:600;text-align:right">Qty Rcvd</th>
            <th style="padding:12px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:600;text-align:right">Unit Price</th>
            <th style="padding:12px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:600;text-align:right">Total</th>
          </tr>
        </thead>
        <tbody>
          @for (item of po.items; track item.id) {
            <tr>
              <td style="padding:12px;border-bottom:1px solid var(--border);font-weight:500;color:var(--text-primary)">{{ item.medicineName }}</td>
              <td style="padding:12px;border-bottom:1px solid var(--border);text-align:right;color:var(--text-primary)">{{ item.orderedQty }}</td>
              <td style="padding:12px;border-bottom:1px solid var(--border);text-align:right;color:var(--text-primary)">{{ item.receivedQty }}</td>
              <td style="padding:12px;border-bottom:1px solid var(--border);text-align:right;color:var(--text-primary)">{{ item.unitPrice | currency:'INR' }}</td>
              <td style="padding:12px;border-bottom:1px solid var(--border);text-align:right;font-weight:600;color:var(--text-primary)">{{ (item.orderedQty * item.unitPrice * (1 + item.gstRate/100)) | currency:'INR' }}</td>
            </tr>
          }
        </tbody>
        <tfoot style="background:var(--bg-card-2)">
          <tr>
            <td colspan="4" style="padding:16px;text-align:right;font-weight:600;font-size:14px;color:var(--text-muted)">Total Amount</td>
            <td style="padding:16px;text-align:right;font-weight:700;font-size:16px;color:var(--primary)">{{ po.totalAmount | currency:'INR' }}</td>
          </tr>
        </tfoot>
      </table>

      @if (po.notes) {
        <div style="margin-top:24px;padding:16px;background:rgba(255,255,100,0.05);border-left:3px solid var(--warning);border-radius:4px">
          <div style="font-size:12px;color:var(--warning);font-weight:700;margin-bottom:4px;text-transform:uppercase">Notes</div>
          <div style="font-size:13px;line-height:1.5">{{ po.notes }}</div>
        </div>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Close</button>
    </div>
  `
})
export class PurchaseOrderViewDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<PurchaseOrderViewDialogComponent>);
  po!: PurchaseOrder;

  constructor(@Inject(MAT_DIALOG_DATA) public data: PurchaseOrder) {}

  ngOnInit() {
    this.po = this.data;
  }

  close() { this.dialogRef.close(); }
}
