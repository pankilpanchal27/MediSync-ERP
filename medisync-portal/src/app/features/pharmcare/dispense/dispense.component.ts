import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PharmCareService, MedicineBatch, Medicine } from '../../../core/services/pharmcare.service';

interface CartItem {
  medicineId: string;
  name: string;
  batchId?: string;
  batchNo?: string;
  unitPrice: number;
  qty: number;
  amount: number;
  gstRate: number;
}

@Component({
  selector: 'app-dispense-counter',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule],
  template: `
    <div style="display:flex;gap:24px;height:calc(100vh - 140px)">
      
      <!-- Left: Catalog & Search -->
      <div class="card" style="flex:2;display:flex;flex-direction:column;gap:0;padding:0">
        <div style="padding:20px;border-bottom:1px solid var(--border)">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:16px">Dispense Counter</h2>
          <div style="display:flex;gap:16px">
            <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Scan barcode or search medicine name..." style="width:100%">
          </div>
            <button class="btn btn--primary" (click)="search()">Search</button>
          </div>
        </div>

        <div style="flex:1;overflow-y:auto;padding:0">
          <table style="width:100%;border-collapse:collapse;text-align:left">
            <thead>
              <tr style="background:var(--bg-card-2)">
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Medicine</th>
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Stock</th>
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Action</th>
              </tr>
            </thead>
            <tbody>
              @for (m of searchResults; track m.id) {
                <tr style="border-bottom:1px solid var(--border)">
                  <td style="padding:12px 20px">
                    <div style="font-weight:600">{{ m.name }}</div>
                    <div style="font-size:12px;color:var(--text-muted)">{{ m.category }} | {{ m.manufacturer }}</div>
                  </td>
                  <td style="padding:12px 20px">
                    <span [style.color]="m.totalStock > 0 ? 'var(--success)' : 'var(--danger)'">{{ m.totalStock }} {{ m.unit }}s</span>
                  </td>
                  <td style="padding:12px 20px">
                    <button class="btn btn--primary" style="padding:6px 12px;font-size:12px" (click)="addToCart(m)" [disabled]="m.totalStock === 0">
                      Add
                    </button>
                  </td>
                </tr>
              }
              @if (searchResults.length === 0) {
                <tr><td colspan="3" style="padding:32px;text-align:center;color:var(--text-muted)">No available stock found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Current Bill -->
      <div class="card" style="flex:1;display:flex;flex-direction:column;gap:0;padding:0;background:rgba(0,168,120,0.03);border:1px solid rgba(0,168,120,0.2)">
        <div style="padding:20px;border-bottom:1px solid rgba(0,168,120,0.2);background:rgba(0,168,120,0.1)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h2 style="font-size:18px;font-weight:700;color:var(--primary)">Current Bill</h2>
          </div>
          
          <div style="display:flex;flex-direction:column;gap:12px">
            <input type="text" placeholder="Patient Name (Optional)" [(ngModel)]="patientName"
                   style="width:100%;background:var(--bg-card-2);border:1px solid var(--border);padding:10px 12px;border-radius:6px;color:var(--text-primary);font-family:'Inter';font-size:13px;outline:none">
            <input type="text" placeholder="Doctor Name (Optional)" [(ngModel)]="doctorName"
                   style="width:100%;background:var(--bg-card-2);border:1px solid var(--border);padding:10px 12px;border-radius:6px;color:var(--text-primary);font-family:'Inter';font-size:13px;outline:none">
          </div>
        </div>

        <div style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px">
          @for (item of cart; track item.medicineId) {
            <div style="background:var(--bg-card-2);padding:12px;border-radius:8px;display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-weight:600;font-size:14px">{{ item.name }}</div>
                <div style="font-size:12px;color:var(--text-muted)">₹{{ item.unitPrice }} x {{ item.qty }}</div>
              </div>
              <div style="display:flex;align-items:center;gap:12px">
                <div style="font-weight:700">₹{{ item.amount }}</div>
                <button (click)="removeFromCart(item)" style="background:none;border:none;color:var(--danger);cursor:pointer;display:flex">
                  <mat-icon style="font-size:18px;width:18px;height:18px">close</mat-icon>
                </button>
              </div>
            </div>
          }
          @if (cart.length === 0) {
            <div style="text-align:center;color:var(--text-muted);margin-top:32px">Cart is empty</div>
          }
        </div>

        <div style="padding:20px;border-top:1px solid rgba(0,168,120,0.2);background:rgba(0,0,0,0.2)">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;color:var(--text-muted);font-size:13px">
            <span>Subtotal</span>
            <span>₹{{ subtotal }}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:16px;color:var(--text-muted);font-size:13px">
            <span>GST Amount</span>
            <span>₹{{ gstTotal | number:'1.2-2' }}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:24px;font-size:24px;font-weight:800;color:var(--primary)">
            <span>Total</span>
            <span>₹{{ total | number:'1.2-2' }}</span>
          </div>

          <button class="btn btn--primary" style="width:100%;padding:16px;font-size:16px" [disabled]="cart.length === 0" (click)="checkout()">
            Complete Sale
          </button>
        </div>
      </div>
    </div>
  `
})
export class DispenseComponent implements OnInit {
  searchTerm = '';
  searchResults: Medicine[] = [];
  
  cart: CartItem[] = [];
  patientName = '';
  doctorName = '';
  subtotal = 0;
  gstTotal = 0;
  total = 0;
  searchTimeout: any;

  constructor(private api: PharmCareService, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.search();
  }

  onSearchChange(newValue: string) {
    this.searchTerm = newValue;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.search();
    }, 300);
  }

  search() {
    this.api.getMedicines(this.searchTerm).subscribe((res: any) => {
      const allMeds = res.data || [];
      // Only show medicines with available stock
      this.searchResults = allMeds.filter((m: any) => m.totalStock > 0);
      this.cdr.detectChanges(); // Force UI update
    });
  }

  addToCart(m: Medicine, requestedQty: number = 1) {
    // Prevent adding if no stock
    if (m.totalStock <= 0) {
      this.snackBar.open(`Medicine ${m.name} is out of stock!`, 'OK', { duration: 3000 });
      return;
    }

    this.api.getAvailableBatches(m.id).subscribe({
      next: (res: any) => {
        const batches = res.data || [];
        if (batches.length === 0) {
          this.snackBar.open(`No active batches for ${m.name}!`, 'OK', { duration: 3000 });
          return;
        }

        const batch = batches[0];
        const existing = this.cart.find(c => c.batchId === batch.id);
        
        if (existing) {
          if (existing.qty + requestedQty > batch.currentQty) {
            this.snackBar.open(`Not enough stock in batch for ${m.name}.`, 'OK', { duration: 3000 });
            return;
          }
          existing.qty += requestedQty;
          existing.amount = existing.qty * existing.unitPrice;
          this.cart = [...this.cart];
        } else {
          const addQty = Math.min(requestedQty, batch.currentQty);
          this.cart.push({
            medicineId: m.id,
            name: m.name,
            batchId: batch.id,
            batchNo: batch.batchNo,
            unitPrice: batch.sellingPrice,
            qty: addQty,
            amount: batch.sellingPrice * addQty,
            gstRate: m.gstRate
          });
          // Force Angular change detection by re-assigning the array reference
          this.cart = [...this.cart];
        }
        this.calculateTotals();
        this.cdr.detectChanges(); // Force UI update immediately
      },
      error: () => this.snackBar.open('Error fetching batch details.', 'OK', { duration: 3000 })
    });
  }

  removeFromCart(item: CartItem) {
    this.cart = this.cart.filter(c => c !== item);
    this.calculateTotals();
    this.cdr.detectChanges();
  }

  calculateTotals() {
    this.subtotal = this.cart.reduce((sum, item) => sum + item.amount, 0);
    this.gstTotal = this.cart.reduce((sum, item) => sum + (item.amount * item.gstRate / 100), 0);
    this.total = this.subtotal + this.gstTotal;
  }

  checkout() {
    const payload = {
      patientName: this.patientName,
      doctorName: this.doctorName,
      discountAmount: 0,
      paymentMode: 'Cash',
      paidAmount: this.total,
      createdBy: 'Pharmacist',
      items: this.cart.map(c => ({
        medicineId: c.medicineId,
        batchId: c.batchId,
        qty: c.qty,
        unitPrice: c.unitPrice,
        discountPercent: 0
      }))
    };

    this.api.createSale(payload).subscribe({
      next: (res: any) => {
        this.snackBar.open('Sale completed successfully! Invoice: ' + res.data.invoiceNumber, 'OK', { duration: 5000 });
        this.cart = [];
        this.patientName = '';
        this.doctorName = '';
        this.calculateTotals();
        this.search(); // Refresh stock in search results
        this.cdr.detectChanges();
      },
      error: (err: any) => this.snackBar.open('Failed to create sale: ' + err.message, 'OK', { duration: 5000 })
    });
  }
}
