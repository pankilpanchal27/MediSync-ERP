import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MediFlowService } from '../../../core/services/mediflow.service';


@Component({
  selector: 'app-expiry-alerts',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Expiry Alerts</h1>
          <p style="color:var(--text-muted)">Monitor batches nearing expiration to minimize waste.</p>
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Item & Batch</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Expiry Date</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Stock Qty</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Status</th>

            </tr>
          </thead>
          <tbody>
            @for (b of alerts; track b.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ b.medicineName }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">Batch: {{ b.batchNo }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:700" [style.color]="b.isExpired ? 'var(--danger)' : 'var(--warning)'">
                    {{ b.expiryDate | date:'mediumDate' }}
                  </div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;font-size:16px">{{ b.currentQty }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  @if (b.isExpired) {
                    <span style="background:rgba(248,81,73,0.15);color:var(--danger);padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">Expired</span>
                  } @else {
                    <span style="background:rgba(210,153,34,0.15);color:var(--warning);padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">Expiring Soon</span>
                  }
                </td>

              </tr>
            }
            @if (alerts.length === 0) {
              <tr>
                <td colspan="4" style="padding:32px;text-align:center;color:var(--text-muted)">No items are near expiry.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ExpiryAlertsComponent implements OnInit {
  alerts: any[] = [];

  constructor(private api: MediFlowService, private dialog: MatDialog) {}

  ngOnInit() {
    this.loadAlerts();
  }

  loadAlerts() {
    this.api.getBatches(undefined, false, true).subscribe({
      next: (res: any) => this.alerts = res.data || [],
      error: (err: any) => console.error(err)
    });
  }


}
