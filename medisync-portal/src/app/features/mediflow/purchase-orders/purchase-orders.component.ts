import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService, PurchaseOrder } from '../../../core/services/mediflow.service';
import { PurchaseOrderFormDialogComponent } from './purchase-order-form-dialog/purchase-order-form-dialog.component';
import { PurchaseOrderViewDialogComponent } from './purchase-order-view-dialog/purchase-order-view-dialog.component';

@Component({
  selector: 'app-purchase-orders',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, CurrencyPipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Purchase Orders</h1>
          <p style="color:var(--text-muted)">Create, track, and manage orders sent to pharmaceutical suppliers.</p>
        </div>
        <button class="btn btn--primary" (click)="openDialog()">
          <mat-icon>add_shopping_cart</mat-icon> Create PO
        </button>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search PO Number or Supplier..." style="width:100%">
          </div>
          <button class="btn btn--primary" style="padding:10px 24px" (click)="loadPOs()">Search</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">PO Details</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Supplier</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Amount</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Status</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (po of pos; track po.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ po.poNumber }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ po.orderDate | date:'mediumDate' }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);color:var(--text-muted);font-weight:500">
                  {{ po.supplierName }}
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600">{{ po.totalAmount | currency:'INR' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ po.items.length }} items</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <span [style.background]="po.status === 'Draft' ? 'var(--border)' : po.status === 'Ordered' ? 'rgba(88,166,255,0.15)' : po.status === 'PartiallyReceived' ? 'rgba(255,193,7,0.15)' : po.status === 'Cancelled' ? 'rgba(248,81,73,0.15)' : 'rgba(46,160,67,0.15)'"
                        [style.color]="po.status === 'Draft' ? 'var(--text-muted)' : po.status === 'Ordered' ? 'var(--info)' : po.status === 'PartiallyReceived' ? 'var(--warning)' : po.status === 'Cancelled' ? 'var(--danger)' : 'var(--success)'"
                        style="padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">
                    {{ po.status === 'PartiallyReceived' ? 'Partially Received' : po.status }}
                  </span>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="display:flex;align-items:center;gap:12px">
                    <button style="background:none;border:none;color:var(--info);cursor:pointer;display:flex;align-items:center;gap:4px;padding:0" (click)="viewPO(po)">
                      <mat-icon style="font-size:18px;width:18px;height:18px;line-height:18px;display:flex;align-items:center;justify-content:center">visibility</mat-icon> <span style="font-size:13px;font-weight:500;line-height:1">View</span>
                    </button>
                    @if (po.status === 'Draft') {
                      <button style="background:none;border:none;color:var(--danger);cursor:pointer;display:flex;align-items:center;gap:4px;padding:0" (click)="cancelPO(po)">
                        <mat-icon style="font-size:18px;width:18px;height:18px;line-height:18px;display:flex;align-items:center;justify-content:center">cancel</mat-icon> <span style="font-size:13px;font-weight:500;line-height:1">Cancel</span>
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
            @if (pos.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No Purchase Orders found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class PurchaseOrdersComponent implements OnInit {
  pos: PurchaseOrder[] = [];
  statusFilter: string = '';
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  constructor(private api: MediFlowService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadPOs();
  }

  loadPOs() {
    this.api.getPurchaseOrders().subscribe({
      next: (res: any) => {
        this.pos = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  openDialog() {
    const dialogRef = this.dialog.open(PurchaseOrderFormDialogComponent, {
      width: '800px',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadPOs();
    });
  }

  viewPO(po: PurchaseOrder) {
    this.dialog.open(PurchaseOrderViewDialogComponent, {
      width: '800px',
      data: po
    });
  }

  cancelPO(po: PurchaseOrder) {
    if (confirm(`Are you sure you want to cancel PO ${po.poNumber}?`)) {
      this.api.cancelPurchaseOrder(po.id).subscribe({
        next: () => {
          this.snackBar.open('PO cancelled successfully', 'OK', { duration: 3000 });
          this.loadPOs();
        },
        error: (err: any) => this.snackBar.open(err.error?.message || 'Error cancelling PO', 'OK', { duration: 3000 })
      });
    }
  }
}
