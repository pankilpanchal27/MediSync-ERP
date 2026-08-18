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
  selector: 'app-emr-list',
  standalone: true,
  imports: [CommonModule, DatePipe, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Electronic Medical Records</div>
          <div class="page-header__subtitle">{{ totalCount() }} EMR records</div>
        </div>
        <button class="btn btn--primary" (click)="snack.open('EMR form — coming soon!','OK',{duration:2000})">
          <mat-icon>add</mat-icon> New EMR
        </button>
      </div>

      <div class="data-table-wrapper">
        @if (loading()) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (records().length === 0) {
          <div class="empty-state"><mat-icon>medical_information</mat-icon><p>No EMR records found</p></div>
        } @else {
          <table mat-table [dataSource]="records()" style="width:100%">
            <ng-container matColumnDef="patient"><th mat-header-cell *matHeaderCellDef>Patient</th><td mat-cell *matCellDef="let r"><div style="font-weight:600;font-size:13px">{{ r.patientName }}</div></td></ng-container>
            <ng-container matColumnDef="doctor"><th mat-header-cell *matHeaderCellDef>Doctor</th><td mat-cell *matCellDef="let r">{{ r.doctorName }}</td></ng-container>
            <ng-container matColumnDef="visitDate"><th mat-header-cell *matHeaderCellDef>Visit Date</th><td mat-cell *matCellDef="let r">{{ r.visitDate | date:'d MMM yyyy' }}</td></ng-container>
            <ng-container matColumnDef="diagnosis"><th mat-header-cell *matHeaderCellDef>Diagnosis</th><td mat-cell *matCellDef="let r" style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ r.diagnosis || '—' }}</td></ng-container>
            <ng-container matColumnDef="vitals">
              <th mat-header-cell *matHeaderCellDef>Vitals</th>
              <td mat-cell *matCellDef="let r" style="font-size:11px;color:var(--text-muted)">
                @if (r.bloodPressure) { <span>BP:{{ r.bloodPressure }} </span> }
                @if (r.pulseRate) { <span>P:{{ r.pulseRate }}bpm </span> }
                @if (r.temperatureCelsius) { <span>T:{{ r.temperatureCelsius }}°C</span> }
              </td>
            </ng-container>
            <ng-container matColumnDef="followUp"><th mat-header-cell *matHeaderCellDef>Follow-up</th><td mat-cell *matCellDef="let r">{{ r.followUpDate ? (r.followUpDate | date:'d MMM') : '—' }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          </table>
          <mat-paginator [length]="totalCount()" [pageSize]="20" (page)="onPage($event)" style="background:transparent;border-top:1px solid var(--border)"></mat-paginator>
        }
      </div>
    </div>
  `
})
export class EmrListComponent implements OnInit {
  private api = inject(NexCareApiService);
  snack = inject(MatSnackBar);

  cols = ['patient', 'doctor', 'visitDate', 'diagnosis', 'vitals', 'followUp'];
  records = signal<any[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  page = 1;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getLabOrders({ page: this.page, pageSize: 20 }).subscribe({ // Using EMR endpoint approximation
      next: () => { this.records.set([]); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    // Note: proper EMR listing endpoint to be wired when backend /emr GET all is added
    this.loading.set(false);
  }

  onPage(e: PageEvent) { this.page = e.pageIndex + 1; this.load(); }
}
