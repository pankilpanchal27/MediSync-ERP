import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MediFlowService, Medicine } from '../../../../core/services/mediflow.service';
import { MedicineFormDialogComponent } from '../medicine-form-dialog/medicine-form-dialog.component';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-medicine-catalog',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, MatDialogModule],
  template: `
    <div style="display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div>
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Medicine Catalog</h1>
          <p style="color:var(--text-muted)">Manage your master list of medicines and pharmaceutical products.</p>
        </div>
        <button class="btn btn--primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Add Medicine
        </button>
      </div>

      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:16px 24px;border-bottom:1px solid var(--border);display:flex;gap:16px;background:var(--bg-card-2)">
          <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search by name or generic name..." style="width:100%">
          </div>
          <button class="btn btn--primary" (click)="loadMedicines()" style="padding:10px 24px">Search</button>
        </div>

        <table style="width:100%;border-collapse:collapse;text-align:left">
          <thead>
            <tr>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Name</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Generic</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Category</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Stock</th>
              <th style="padding:16px 24px;font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (m of medicines; track m.id) {
              <tr style="transition:background 0.2s" onmouseover="this.style.background='var(--bg-card-2)'" onmouseout="this.style.background='transparent'">
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <div style="font-weight:600;color:var(--text-primary)">{{ m.name }}</div>
                  <div style="font-size:12px;color:var(--text-muted)">{{ m.manufacturer }}</div>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border);color:var(--text-muted)">{{ m.genericName }}</td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <span style="background:var(--border);padding:4px 10px;border-radius:12px;font-size:12px">{{ m.category }}</span>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <span [style.color]="m.totalStock > 0 ? 'var(--success)' : 'var(--danger)'" style="font-weight:600">
                    {{ m.totalStock }} {{ m.unit }}s
                  </span>
                </td>
                <td style="padding:16px 24px;border-bottom:1px solid var(--border)">
                  <button (click)="editMedicine(m)" style="background:none;border:none;color:var(--primary);cursor:pointer;padding:4px"><mat-icon>edit</mat-icon></button>
                </td>
              </tr>
            }
            @if (isLoading) {
              <tr>
                <td colspan="5" style="padding:48px;text-align:center;color:var(--text-muted)">
                  <div style="display:flex;flex-direction:column;align-items:center;gap:16px">
                    <div style="width:32px;height:32px;border:3px solid rgba(0,168,120,0.2);border-top-color:var(--primary);border-radius:50%;animation:spin 1s linear infinite"></div>
                    <div style="font-weight:500">Loading medicines from database...</div>
                  </div>
                  <style>
                    @keyframes spin { to { transform: rotate(360deg); } }
                  </style>
                </td>
              </tr>
            }
            @if (!isLoading && medicines.length === 0) {
              <tr>
                <td colspan="5" style="padding:32px;text-align:center;color:var(--text-muted)">No medicines found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class MedicineCatalogComponent implements OnInit {
  medicines: Medicine[] = [];
  searchTerm = '';
  isLoading = true;
  private searchTimeout: any;
  private dialog = inject(MatDialog);

  constructor(private api: MediFlowService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadMedicines();
  }

  openDialog() {
    const dialogRef = this.dialog.open(MedicineFormDialogComponent, {
      width: '600px',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadMedicines();
    });
  }

  editMedicine(medicine: any) {
    const dialogRef = this.dialog.open(MedicineFormDialogComponent, {
      width: '600px',
      data: medicine,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadMedicines();
    });
  }

  onSearchChange(newValue: string) {
    this.searchTerm = newValue;
    
    // Clear previous timeout so we don't spam the API while typing
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    // Wait 300ms after the user stops typing before making the API request
    this.searchTimeout = setTimeout(() => {
      this.loadMedicines();
    }, 300);
  }

  loadMedicines() {
    this.isLoading = true;
    this.cdr.detectChanges(); // Force UI to show loading spinner
    
    const token = localStorage.getItem('token') || localStorage.getItem('medisync_token');
    
    let url = `${environment.apiUrl}/pharmcare/medicines?`;
    if (this.searchTerm) {
      url += `search=${encodeURIComponent(this.searchTerm)}&`;
    }

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    })
    .then(res => {
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('medisync_token');
        window.location.href = '/login';
        return null;
      }
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then(res => {
      if (res) {
        this.medicines = res.data || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    })
    .catch(e => {
      console.error('Native Fetch Error:', e);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }
}
