import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService } from '../../../core/services/mediflow.service';
import { SupplierFormDialogComponent } from './supplier-form-dialog/supplier-form-dialog.component';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, DatePipe, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Supplier Management</h1>
          <p style="color:var(--text-muted)">Manage supplier relationships, view performance, and track reliability.</p>
        </div>
        <button class="btn btn--primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Add Supplier
        </button>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search suppliers by name or email..." style="width:100%">
          </div>
          <button class="btn btn--primary" style="padding:10px 24px" (click)="loadSuppliers()">Search</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="text-align:left;padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Supplier Name</th>
              <th style="text-align:left;padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Contact Info</th>
              <th style="text-align:center;padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Performance</th>
              <th style="text-align:center;padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Status</th>
              <th style="text-align:center;padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (s of suppliers; track s.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ s.name }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:500">{{ s.contactPerson || 'N/A' }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ s.email || s.phone }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);text-align:center">
                  <div style="display:flex;align-items:center;justify-content:center;gap:4px">
                    <mat-icon style="font-size:16px;width:16px;height:16px;line-height:16px;color:var(--warning)">star</mat-icon>
                    <span style="font-weight:600;line-height:16px;padding-top:1px">4.8</span>
                  </div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);text-align:center">
                  @if (s.isActive) {
                    <span style="background:rgba(46,160,67,0.15);color:var(--success);padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">Active</span>
                  } @else {
                    <span style="background:var(--border);color:var(--text-muted);padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600">Inactive</span>
                  }
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);text-align:center">
                  <div style="display:flex;align-items:center;justify-content:center;gap:16px">
                    <button style="background:none;border:none;color:var(--primary);cursor:pointer;display:flex;align-items:center;gap:4px;padding:0" (click)="openDialog(s)">
                      <mat-icon style="font-size:18px;width:18px;height:18px;line-height:18px">edit</mat-icon> 
                      <span style="font-size:13px;font-weight:500;line-height:18px">Edit</span>
                    </button>
                    <button style="background:none;border:none;color:var(--danger);cursor:pointer;display:flex;align-items:center;padding:0" (click)="deleteSupplier(s)">
                      <mat-icon style="font-size:18px;width:18px;height:18px;line-height:18px">delete</mat-icon>
                    </button>
                  </div>
                </td>
              </tr>
            }
            @if (suppliers.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No suppliers found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SuppliersComponent implements OnInit {
  suppliers: any[] = [];
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  constructor(private api: MediFlowService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadSuppliers();
  }

  loadSuppliers() {
    this.api.getSuppliers().subscribe({
      next: (res: any) => {
        this.suppliers = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error(err)
    });
  }

  openDialog(supplier?: any) {
    const dialogRef = this.dialog.open(SupplierFormDialogComponent, { width: '600px', data: supplier });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) this.loadSuppliers();
    });
  }

  deleteSupplier(supplier: any) {
    if (confirm(`Are you sure you want to delete ${supplier.name}?`)) {
      this.api.deleteSupplier(supplier.id).subscribe({
        next: () => {
          this.snackBar.open('Supplier deleted', 'OK', { duration: 3000 });
          this.loadSuppliers();
        },
        error: (err) => this.snackBar.open(err.error?.message || 'Error deleting supplier', 'OK', { duration: 3000 })
      });
    }
  }
}
