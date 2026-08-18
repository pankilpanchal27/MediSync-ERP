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
  selector: 'app-prescription-list',
  standalone: true,
  imports: [CommonModule, DatePipe, MatTableModule, MatPaginatorModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <div class="page-header__title">Prescriptions</div>
          <div class="page-header__subtitle">Manage all patient prescriptions</div>
        </div>
        <button class="btn btn--primary" (click)="snack.open('Prescription form — coming soon!','OK',{duration:2000})">
          <mat-icon>medication</mat-icon> New Prescription
        </button>
      </div>
      <div class="empty-state card">
        <mat-icon>medication</mat-icon>
        <p>View prescriptions from the Patient Detail page</p>
        <small>Navigate to a patient's profile to see their prescriptions</small>
      </div>
    </div>
  `
})
export class PrescriptionListComponent {
  snack = inject(MatSnackBar);
}
