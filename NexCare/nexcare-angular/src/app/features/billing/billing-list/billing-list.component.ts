import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NexCareApiService } from '../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-billing-list',
  standalone: true,
  imports: [CommonModule, DatePipe, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Billing & Invoices</div>
          <div class="page-header__subtitle">{{ totalCount() }} invoices</div>
        </div>
        <button class="btn btn--primary" (click)="snack.open('Billing form — coming soon!','OK',{duration:2000})">
          <mat-icon>receipt_long</mat-icon> New Invoice
        </button>
      </div>

      <div class="data-table-wrapper">
        @if (loading()) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (bills().length === 0) {
          <div class="empty-state"><mat-icon>receipt_long</mat-icon><p>No bills found</p></div>
        } @else {
          <table mat-table [dataSource]="bills()" style="width:100%">
            <ng-container matColumnDef="billNumber"><th mat-header-cell *matHeaderCellDef>Bill #</th><td mat-cell *matCellDef="let b"><span class="badge badge--purple">{{ b.billNumber }}</span></td></ng-container>
            <ng-container matColumnDef="patient"><th mat-header-cell *matHeaderCellDef>Patient</th><td mat-cell *matCellDef="let b" style="font-weight:600;font-size:13px">{{ b.patientName }}</td></ng-container>
            <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let b">{{ b.billDate | date:'d MMM yyyy' }}</td></ng-container>
            <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let b" style="font-weight:600">₹{{ b.totalAmount | number:'1.2-2' }}</td></ng-container>
            <ng-container matColumnDef="paid"><th mat-header-cell *matHeaderCellDef>Paid</th><td mat-cell *matCellDef="let b" style="color:var(--accent)">₹{{ b.paidAmount | number:'1.2-2' }}</td></ng-container>
            <ng-container matColumnDef="balance"><th mat-header-cell *matHeaderCellDef>Balance</th><td mat-cell *matCellDef="let b" style="color:var(--danger)">₹{{ b.balanceAmount | number:'1.2-2' }}</td></ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let b">
                <span [class]="getBillStatusClass(b.status)">{{ b.status }}</span>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="20" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class BillingListComponent implements OnInit {
  private api = inject(NexCareApiService);
  snack = inject(MatSnackBar);

  cols = ['billNumber', 'patient', 'date', 'total', 'paid', 'balance', 'status'];
  bills = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  page = 1;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getBills({ page: this.page, pageSize: 20 }).subscribe({ next: (res) => { this.bills.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.load(); }

  getBillStatusClass(s: string): string {
    const m: any = { Draft: 'badge badge--gray', Pending: 'badge badge--warning', PartiallyPaid: 'badge badge--info', Paid: 'badge badge--success', Cancelled: 'badge badge--danger' };
    return m[s] || 'badge badge--gray';
  }
}
