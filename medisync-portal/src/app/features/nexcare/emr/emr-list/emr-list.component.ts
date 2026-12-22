import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { EmrFormDialogComponent } from '../emr-form-dialog/emr-form-dialog.component';

@Component({
  selector: 'app-emr-list',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatMenuModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">EMR Records</div>
          <div class="page-header__subtitle">{{ totalCount() }} patient records found</div>
        </div>
        <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Record</button>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && records().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (records().length === 0) {
          <div class="empty-state"><mat-icon>folder_shared</mat-icon><p>No medical records found</p></div>
        } @else {
          <table mat-table [dataSource]="records()" style="width:100%">
            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef>Patient</th>
              <td mat-cell *matCellDef="let r"><div style="font-weight:600;font-size:13px">{{ r.patientName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="doctor">
              <th mat-header-cell *matHeaderCellDef>Attending Doctor</th>
              <td mat-cell *matCellDef="let r"><div style="font-size:13px">{{ r.doctorName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Visit Date</th>
              <td mat-cell *matCellDef="let r" style="font-size:13px">{{ r.visitDate | date:'d MMM yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="diagnosis">
              <th mat-header-cell *matHeaderCellDef>Diagnosis</th>
              <td mat-cell *matCellDef="let r"><div style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ r.diagnosis || 'N/A' }}</div></td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef style="width: 120px; text-align: center;">ACTIONS</th>
              <td mat-cell *matCellDef="let r" style="text-align:center">
                <button class="btn btn--secondary btn--sm" (click)="openForm(r)"><mat-icon style="font-size:16px">edit</mat-icon> View / Edit</button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50, 100]" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class EmrListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  cols = ['patient', 'doctor', 'date', 'diagnosis', 'actions'];
  records = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  page = 1;
  pageSize = 20;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getEMRRecords({ page: this.page, pageSize: this.pageSize }).subscribe({
      next: (res) => { 
        this.records.set(res.data.items || res.data); 
        this.totalCount.set(res.data.totalCount || (res.data.items || res.data).length);
        this.loading.set(false); 
      },
      error: () => this.loading.set(false)
    });
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  openForm(record?: any) {
    const dialogRef = this.dialog.open(EmrFormDialogComponent, { width: '800px', data: record });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }
}
