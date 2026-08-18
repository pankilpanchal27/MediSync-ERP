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
  selector: 'app-lab-list',
  standalone: true,
  imports: [CommonModule, DatePipe, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Laboratory</div>
          <div class="page-header__subtitle">{{ totalCount() }} lab orders</div>
        </div>
        <button class="btn btn--primary" (click)="snack.open('Lab order form — coming soon!','OK',{duration:2000})">
          <mat-icon>science</mat-icon> New Lab Order
        </button>
      </div>

      <div class="data-table-wrapper">
        @if (loading()) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (orders().length === 0) {
          <div class="empty-state"><mat-icon>science</mat-icon><p>No lab orders found</p></div>
        } @else {
          <table mat-table [dataSource]="orders()" style="width:100%">
            <ng-container matColumnDef="orderNumber"><th mat-header-cell *matHeaderCellDef>Order #</th><td mat-cell *matCellDef="let o"><span class="badge badge--info">{{ o.orderNumber }}</span></td></ng-container>
            <ng-container matColumnDef="patient"><th mat-header-cell *matHeaderCellDef>Patient</th><td mat-cell *matCellDef="let o" style="font-weight:600;font-size:13px">{{ o.patientName }}</td></ng-container>
            <ng-container matColumnDef="doctor"><th mat-header-cell *matHeaderCellDef>Ordered By</th><td mat-cell *matCellDef="let o">{{ o.doctorName }}</td></ng-container>
            <ng-container matColumnDef="tests"><th mat-header-cell *matHeaderCellDef>Tests</th><td mat-cell *matCellDef="let o"><span class="badge badge--gray">{{ o.tests?.length || 0 }} test(s)</span></td></ng-container>
            <ng-container matColumnDef="orderDate"><th mat-header-cell *matHeaderCellDef>Ordered</th><td mat-cell *matCellDef="let o">{{ o.orderDate | date:'d MMM yyyy' }}</td></ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let o">
                <span [class]="getLabStatusClass(o.status)">{{ o.status }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="report"><th mat-header-cell *matHeaderCellDef>Report</th>
              <td mat-cell *matCellDef="let o">
                @if (o.report) { <span class="badge badge--success">Available</span> }
                @else { <span class="badge badge--gray">Pending</span> }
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
export class LabListComponent implements OnInit {
  private api = inject(NexCareApiService);
  snack = inject(MatSnackBar);

  cols = ['orderNumber', 'patient', 'doctor', 'tests', 'orderDate', 'status', 'report'];
  orders = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  page = 1;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getLabOrders({ page: this.page, pageSize: 20 }).subscribe({ next: (res) => { this.orders.set(res.data.items); this.totalCount.set(res.data.totalCount); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.load(); }

  getLabStatusClass(s: string): string {
    const m: any = { Ordered: 'badge badge--warning', SampleCollected: 'badge badge--info', InProgress: 'badge badge--purple', Completed: 'badge badge--success', Cancelled: 'badge badge--danger' };
    return m[s] || 'badge badge--gray';
  }
}
