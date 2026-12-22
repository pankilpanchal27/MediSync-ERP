import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MediFlowService } from '../../../core/services/mediflow.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px;padding-bottom:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px;display:flex;align-items:center;gap:12px">
            Inventory Dashboard
            <span style="font-size:12px;font-weight:600;background:rgba(46,160,67,0.15);color:var(--success);padding:4px 10px;border-radius:12px;display:flex;align-items:center;gap:4px">
              <span style="width:8px;height:8px;background:var(--success);border-radius:50%;display:inline-block;animation:pulse 2s infinite"></span>
              Live
            </span>
          </h1>
          <p style="color:var(--text-muted)">Real-time overview of your pharmacy stock and operations.</p>
          <div *ngIf="errorMessage" style="color:var(--danger);font-weight:600;margin-top:8px">
            Error: {{ errorMessage }}
          </div>
        </div>
      </div>

      <style>
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(46,160,67,0.4); }
          70% { box-shadow: 0 0 0 6px rgba(46,160,67,0); }
          100% { box-shadow: 0 0 0 0 rgba(46,160,67,0); }
        }
      </style>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px">
        
        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Pending POs</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(0,119,182,0.15);color:var(--primary);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">pending_actions</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">{{ pendingPOs }}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:500">Awaiting supplier fulfillment</div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Stock Value</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(46,160,67,0.15);color:var(--success);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">account_balance</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">₹{{ stockValue | number:'1.2-2' }}</div>
          <div style="font-size:13px;color:var(--text-muted);font-weight:500">Total estimated value in warehouse</div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px">Critical Alerts</div>
            <div style="width:36px;height:36px;border-radius:10px;background:rgba(248,81,73,0.15);color:var(--danger);display:flex;align-items:center;justify-content:center">
              <mat-icon style="font-size:20px;width:20px;height:20px">error_outline</mat-icon>
            </div>
          </div>
          <div style="font-size:32px;font-weight:700">{{ criticalAlerts }}</div>
          <div style="font-size:13px;color:var(--danger);font-weight:500">Low stock & expiries requiring attention</div>
        </div>

      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  pendingPOs = 0;
  stockValue = 0;
  criticalAlerts = 0;
  errorMessage = '';
  private signalRSub?: Subscription;

  constructor(private api: MediFlowService, private signalR: SignalRService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadData();

    // Start SignalR connection and listen for updates
    this.signalR.startConnection();
    this.signalRSub = this.signalR.dashboardUpdated$.subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy() {
    if (this.signalRSub) {
      this.signalRSub.unsubscribe();
    }
  }

  loadData() {
    this.api.getPurchaseOrders().subscribe({
      next: (res: any) => {
        const allPos = res.data || [];
        this.pendingPOs = allPos.filter((p: any) => p.status === 'Ordered' || p.status === 'PartiallyReceived').length;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMessage = 'PO Error: ' + err.message;
        this.cdr.detectChanges();
      }
    });

    this.api.getStockBatches().subscribe({
      next: (res: any) => {
        const batches = res.data || [];
        this.stockValue = batches.reduce((sum: number, b: any) => sum + (b.currentQty * b.purchasePrice), 0);
        this.criticalAlerts = batches.filter((b: any) => b.isLowStock || b.isExpired || b.isExpiringSoon).length;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMessage = 'Stock Error: ' + err.message;
        this.cdr.detectChanges();
      }
    });
  }
}
