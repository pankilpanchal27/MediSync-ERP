import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PharmCareService } from '../../../core/services/pharmcare.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div>
        <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Pharmacy Dashboard</h1>
        <p style="color:var(--text-muted)">Overview of your store's performance and inventory alerts.</p>
      </div>

      <!-- KPIs -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px">
        
        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Total Medicines</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(0,168,120,0.15);color:var(--primary);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">medication</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">{{ totalMedicines }}</div>
          <div style="font-size:13px;color:var(--success);font-weight:500;display:flex;align-items:center;gap:4px">
            <mat-icon style="font-size:16px;width:16px;height:16px">trending_up</mat-icon>
            Active catalog items
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Low Stock Items</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(245,158,11,0.15);color:var(--warning);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">inventory_2</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">{{ lowStockCount }}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:500">Requires immediate order</div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Expiring Soon</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(239,68,68,0.15);color:var(--danger);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">event_busy</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">{{ expiringCount }}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:500">Items expiring in < 60 days</div>
        </div>

      </div>

      <!-- Content Grid -->
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:24px">
        
        <!-- Recent Sales Table -->
        <div class="card" style="padding:0;overflow:hidden">
          <div style="padding:20px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
            <h3 style="font-size:16px;font-weight:600">Recent Sales</h3>
            <button class="btn btn--primary" style="padding:8px 16px;font-size:13px" routerLink="/pharmcare/sales">View All</button>
          </div>
          @if (recentSales.length === 0) {
            <div style="padding:32px;text-align:center;color:var(--text-muted)">
               No sales recorded yet today.
            </div>
          } @else {
            <table class="data-table" style="width:100%;text-align:left;border-collapse:collapse">
              <thead>
                <tr style="border-bottom:1px solid var(--border);color:var(--text-muted);font-size:12px;text-transform:uppercase">
                  <th style="padding:12px 24px">Invoice</th>
                  <th style="padding:12px 24px">Date</th>
                  <th style="padding:12px 24px;text-align:right">Total</th>
                </tr>
              </thead>
              <tbody>
                @for (sale of recentSales; track sale.id) {
                  <tr style="border-bottom:1px solid var(--border)">
                    <td style="padding:12px 24px;font-weight:600">{{ sale.invoiceNumber }}</td>
                    <td style="padding:12px 24px;color:var(--text-muted)">{{ sale.invoiceDate | date:'mediumDate' }}</td>
                    <td style="padding:12px 24px;text-align:right;font-weight:600">{{ sale.totalAmount | currency:'INR' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>

        <!-- Expiry Alerts List -->
        <div class="card" style="padding:0;overflow:hidden">
          <div style="padding:20px 24px;border-bottom:1px solid var(--border)">
            <h3 style="font-size:16px;font-weight:600">Expiry Alerts</h3>
          </div>
          <div style="padding:32px;text-align:center;color:var(--text-muted)">
             No critical expirations.
          </div>
        </div>

      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  totalMedicines = 0;
  lowStockCount = 0;
  expiringCount = 0;
  recentSales: any[] = [];

  constructor(private api: PharmCareService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.api.getDashboard().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.totalMedicines = res.data.totalMedicines || 0;
          this.lowStockCount = res.data.lowStockCount || 0;
          this.expiringCount = res.data.expiringCount || 0;
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => console.error(err)
    });

    this.api.getSales().subscribe({
      next: (res: any) => {
        if (res && res.data && Array.isArray(res.data)) {
          // just take top 5
          this.recentSales = res.data.slice(0, 5);
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => console.error(err)
    });
  }
}
