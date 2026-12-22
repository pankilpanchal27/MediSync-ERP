import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';
import { PrescriptionFormDialogComponent } from '../prescription-form-dialog/prescription-form-dialog.component';

@Component({
  selector: 'app-prescription-list',
  standalone: true,
  imports: [CommonModule, DatePipe, MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Prescriptions</div>
          <div class="page-header__subtitle">{{ prescriptions().length }} prescriptions issued</div>
        </div>
        <button class="btn btn--primary" (click)="openForm()"><mat-icon>add</mat-icon> New Prescription</button>
      </div>

      <div class="data-table-wrapper">
        @if (loading() && prescriptions().length === 0) {
          <div class="loading-overlay"><mat-spinner diameter="32"/></div>
        } @else if (prescriptions().length === 0) {
          <div class="empty-state"><mat-icon>medication</mat-icon><p>No prescriptions found</p></div>
        } @else {
          <table mat-table [dataSource]="prescriptions()" style="width:100%">
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let p">{{ p.prescriptionDate | date:'d MMM yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="patient">
              <th mat-header-cell *matHeaderCellDef>Patient</th>
              <td mat-cell *matCellDef="let p"><div style="font-weight:600">{{ p.patientName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="doctor">
              <th mat-header-cell *matHeaderCellDef>Doctor</th>
              <td mat-cell *matCellDef="let p">{{ p.doctorName }}</td>
            </ng-container>
            <ng-container matColumnDef="items">
              <th mat-header-cell *matHeaderCellDef>Medicines</th>
              <td mat-cell *matCellDef="let p">
                <div style="display:flex;flex-direction:column;gap:4px">
                  @for (item of p.items; track item.medicineName) {
                    <div style="font-size:12px">
                      <strong>{{ item.medicineName }}</strong> ({{ item.dosage }}) — {{ item.frequency }} for {{ item.duration }}
                    </div>
                  }
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let p">
                @if (p.isDispensed) { <span class="badge badge--success">Dispensed</span> }
                @else { <span class="badge badge--warning">Pending</span> }
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let p" style="text-align:right">
                <!-- If dispense feature is needed, could add a button here later -->
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          </table>
        }
      </div>
    </div>
  `
})
export class PrescriptionListComponent implements OnInit {
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  cols = ['date', 'patient', 'doctor', 'items', 'status', 'actions'];
  prescriptions = signal<any[]>([]);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getPrescriptions().subscribe({
      next: (res) => {
        this.prescriptions.set(res.data.items || res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openForm() {
    const dialogRef = this.dialog.open(PrescriptionFormDialogComponent, { width: '800px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.load();
    });
  }
}
