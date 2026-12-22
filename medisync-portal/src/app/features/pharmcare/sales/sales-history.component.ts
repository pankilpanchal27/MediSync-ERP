import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { PharmCareService, SaleInvoice } from '../../../core/services/pharmcare.service';

@Component({
  selector: 'app-sales-history',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, CurrencyPipe],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Sales History</h1>
          <p style="color:var(--text-muted)">View past invoices, filter by date, and reprint bills.</p>
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search by patient name..." style="width:100%">
          </div>
          <button class="btn btn--primary" (click)="loadSales()" style="padding:10px 24px">Filter</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Date & Inv No.</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Patient Details</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Amount</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Status</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Action</th>
            </tr>
          </thead>
          <tbody>
            @for (s of sales; track s.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ s.invoiceDate | date:'mediumDate' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ s.invoiceNumber }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:500">{{ s.patientName || 'Walk-in Customer' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ formatDoctorName(s.doctorName) }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600">{{ s.totalAmount | currency:'INR' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ s.paymentMode }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <span [style.background]="s.status === 'Paid' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)'"
                        [style.color]="s.status === 'Paid' ? 'var(--success)' : 'var(--warning)'"
                        style="padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">
                    {{ s.status }}
                  </span>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <button style="background:none;border:none;color:var(--primary);cursor:pointer;display:flex;align-items:center;gap:4px">
                    <mat-icon style="font-size:18px;width:18px;height:18px;line-height:18px">print</mat-icon>
                    <span style="font-size:13px;font-weight:500">Print</span>
                  </button>
                </td>
              </tr>
            }
            @if (sales.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No sales found for this filter.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SalesHistoryComponent implements OnInit {
  sales: SaleInvoice[] = [];
  searchTerm = '';
  searchTimeout: any;

  constructor(private api: PharmCareService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadSales();
  }

  onSearchChange(newValue: string) {
    this.searchTerm = newValue;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.loadSales();
    }, 300);
  }

  loadSales() {
    this.api.getSales(undefined, undefined, this.searchTerm).subscribe({
      next: (res: any) => {
        this.sales = res.data || [];
        this.cdr.detectChanges(); // Force UI update
      },
      error: (err: any) => console.error(err)
    });
  }

  formatDoctorName(name?: string): string {
    if (!name) return 'N/A';
    if (name.trim().toLowerCase().startsWith('dr.')) return name.trim();
    if (name.trim().toLowerCase().startsWith('dr ')) return 'Dr. ' + name.trim().substring(3).trim();
    return 'Dr. ' + name.trim();
  }
}
