import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, PercentPipe, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MediFlowService } from '../../../core/services/mediflow.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, CurrencyPipe, PercentPipe, DatePipe],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px;padding-bottom:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Analytics & Reports</h1>
          <p style="color:var(--text-muted)">Generate comprehensive insights on inventory valuation, PO fulfillment rates, and wastage.</p>
        </div>
      </div>

      <!-- Tabs -->
      <div style="display:flex;gap:16px;border-bottom:1px solid var(--border);padding-bottom:16px">
        <button [class.active]="activeTab === 'valuation'" (click)="activeTab = 'valuation'" class="tab-btn">Inventory Valuation</button>
        <button [class.active]="activeTab === 'fulfillment'" (click)="activeTab = 'fulfillment'" class="tab-btn">Supplier Fulfillment</button>
        <button [class.active]="activeTab === 'wastage'" (click)="activeTab = 'wastage'" class="tab-btn">Wastage & Expiry</button>
      </div>

      <!-- Valuation View -->
      <div *ngIf="activeTab === 'valuation'">
        <div *ngIf="loading" style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"></mat-spinner></div>
        <div *ngIf="!loading" class="card" style="padding:0;overflow:hidden">
          <table class="report-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Medicine Name</th>
                <th style="text-align:right">Total Quantity</th>
                <th style="text-align:right">Total Value</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of valuationData">
                <td><span class="badge">{{ item.category }}</span></td>
                <td style="font-weight:500">{{ item.medicineName }}</td>
                <td style="text-align:right">{{ item.totalQuantity }}</td>
                <td style="text-align:right;font-weight:600;color:var(--success)">{{ item.totalValue | currency:'INR':'symbol':'1.2-2' }}</td>
              </tr>
              <tr *ngIf="valuationData.length === 0">
                <td colspan="4" style="text-align:center;padding:32px;color:var(--text-muted)">No inventory data available.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Fulfillment View -->
      <div *ngIf="activeTab === 'fulfillment'">
        <div *ngIf="loading" style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"></mat-spinner></div>
        <div *ngIf="!loading" class="card" style="padding:0;overflow:hidden">
          <table class="report-table">
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th style="text-align:center">Ordered Qty</th>
                <th style="text-align:center">Received Qty</th>
                <th>Fulfillment Rate</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of fulfillmentData">
                <td style="font-weight:500">{{ item.supplierName }}</td>
                <td style="text-align:center">{{ item.totalOrdered }}</td>
                <td style="text-align:center">{{ item.totalReceived }}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="flex:1;height:8px;background:var(--border);border-radius:4px;overflow:hidden">
                      <div [style.width.%]="item.fulfillmentPercentage" 
                           [style.background]="item.fulfillmentPercentage >= 90 ? 'var(--success)' : item.fulfillmentPercentage >= 50 ? 'var(--warning)' : 'var(--danger)'" 
                           style="height:100%;transition:width 1s"></div>
                    </div>
                    <span style="font-weight:600;font-size:12px;width:40px">{{ item.fulfillmentPercentage }}%</span>
                  </div>
                </td>
              </tr>
              <tr *ngIf="fulfillmentData.length === 0">
                <td colspan="4" style="text-align:center;padding:32px;color:var(--text-muted)">No supplier fulfillment data available.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Wastage View -->
      <div *ngIf="activeTab === 'wastage'">
        <div *ngIf="loading" style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"></mat-spinner></div>
        <div *ngIf="!loading" class="card" style="padding:0;overflow:hidden">
          <table class="report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Medicine Name</th>
                <th>Batch No</th>
                <th>Reason</th>
                <th style="text-align:center">Qty Lost</th>
                <th style="text-align:right">Financial Loss</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of wastageData">
                <td style="color:var(--text-muted)">{{ item.adjustmentDate | date:'mediumDate' }}</td>
                <td style="font-weight:500">{{ item.medicineName }}</td>
                <td><span style="font-family:monospace;background:var(--border);padding:2px 6px;border-radius:4px">{{ item.batchNo }}</span></td>
                <td>
                  <span class="badge danger">{{ item.reason }}</span>
                </td>
                <td style="text-align:center">{{ item.quantityLost }}</td>
                <td style="text-align:right;font-weight:600;color:var(--danger)">-{{ item.financialLoss | currency:'INR':'symbol':'1.2-2' }}</td>
              </tr>
              <tr *ngIf="wastageData.length === 0">
                <td colspan="6" style="text-align:center;padding:32px;color:var(--text-muted)">No wastage data available.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .tab-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      font-weight: 600;
      font-size: 14px;
      padding: 8px 16px;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;
    }
    .tab-btn:hover { color: var(--text-primary); }
    .tab-btn.active {
      color: var(--primary);
      border-bottom: 2px solid var(--primary);
    }
    .report-table { width: 100%; border-collapse: collapse; text-align: left; }
    .report-table th {
      text-align: left;
      padding: 16px 24px;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .report-table td {
      padding: 16px 24px;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 14px;
    }
    .report-table tr:hover { background:var(--bg-card-2); }
    .badge {
      background: rgba(0,119,182,0.15);
      color: var(--primary);
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .badge.danger {
      background: rgba(248,81,73,0.15);
      color: var(--danger);
    }
  `]
})
export class ReportsComponent implements OnInit {
  private api = inject(MediFlowService);
  private cdr = inject(ChangeDetectorRef);

  activeTab: 'valuation' | 'fulfillment' | 'wastage' = 'valuation';
  loading = true;

  valuationData: any[] = [];
  fulfillmentData: any[] = [];
  wastageData: any[] = [];

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading = true;
    
    // Load Valuation
    this.api.getInventoryValuation().subscribe({
      next: (res: any) => {
        this.valuationData = res.data || [];
        this.checkLoading();
      },
      error: () => this.checkLoading()
    });

    // Load Fulfillment
    this.api.getSupplierFulfillment().subscribe({
      next: (res: any) => {
        this.fulfillmentData = res.data || [];
        this.checkLoading();
      },
      error: () => this.checkLoading()
    });

    // Load Wastage
    this.api.getWastageReport().subscribe({
      next: (res: any) => {
        this.wastageData = res.data || [];
        this.checkLoading();
      },
      error: () => this.checkLoading()
    });
  }

  private pendingRequests = 3;
  checkLoading() {
    this.pendingRequests--;
    if (this.pendingRequests <= 0) {
      this.loading = false;
      this.cdr.detectChanges(); // Fix for Zone.js issue
    }
  }
}
