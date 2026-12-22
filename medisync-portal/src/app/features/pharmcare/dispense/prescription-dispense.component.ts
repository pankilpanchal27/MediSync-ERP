import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PharmCareService, Medicine } from '../../../core/services/pharmcare.service';
import { Subscription, interval } from 'rxjs';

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
  selector: 'app-prescription-dispense',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule],
  template: `
    <div style="display:flex;gap:24px;height:calc(100vh - 140px)">
      
      <!-- Left: Pending Prescriptions -->
      <div class="card" style="flex:2;display:flex;flex-direction:column;gap:0;padding:0">
        <div style="padding:20px;border-bottom:1px solid var(--border)">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:16px">Pending EMR Prescriptions</h2>
          <div style="display:flex;gap:16px">
            <div class="search-box" style="flex:1">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search by patient name..." style="width:100%">
          </div>
            <div style="display:flex;align-items:center;color:var(--success);font-size:12px;gap:6px;background:rgba(0,168,120,0.1);padding:0 12px;border-radius:20px">
              <div style="width:8px;height:8px;background:var(--success);border-radius:50%;animation:pulse 2s infinite"></div>
              Live
            </div>
          </div>
        </div>

        <div style="flex:1;overflow-y:auto;padding:0">
          <table style="width:100%;border-collapse:collapse;text-align:left">
            <thead>
              <tr style="background:var(--bg-card-2)">
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Date</th>
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Patient</th>
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Doctor</th>
                <th style="padding:12px 20px;font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;border-bottom:1px solid var(--border)">Action</th>
              </tr>
            </thead>
            <tbody>
              @for (p of filteredPrescriptions; track p.id) {
                <tr style="border-bottom:1px solid var(--border);background:{{ selectedPrescription?.id === p.id ? 'rgba(0,168,120,0.1)' : 'transparent' }}">
                  <td style="padding:16px 20px;font-size:13px">{{ p.prescriptionDate | date:'mediumDate' }}</td>
                  <td style="padding:16px 20px;font-size:13px;font-weight:600">{{ p.patientName }}</td>
                  <td style="padding:16px 20px;font-size:13px;color:var(--text-muted)">{{ p.doctorName }}</td>
                  <td style="padding:16px 20px">
                    <button class="btn btn--primary" style="padding:6px 12px;font-size:12px" (click)="selectPrescription(p)">Load</button>
                  </td>
                </tr>
              }
              @if (filteredPrescriptions.length === 0) {
                <tr><td colspan="4" style="padding:32px;text-align:center;color:var(--text-muted)">No pending prescriptions found.</td></tr>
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
            <input type="text" placeholder="Patient Name" [(ngModel)]="patientName" readonly
                   style="width:100%;background:var(--bg-card-2);border:1px solid var(--border);padding:10px 12px;border-radius:6px;color:var(--text-primary);font-family:'Inter';font-size:13px;outline:none">
            <input type="text" placeholder="Doctor Name" [(ngModel)]="doctorName" readonly
                   style="width:100%;background:var(--bg-card-2);border:1px solid var(--border);padding:10px 12px;border-radius:6px;color:var(--text-primary);font-family:'Inter';font-size:13px;outline:none">
          </div>

          @if (selectedPrescription) {
            <div style="margin-top:16px;background:rgba(0,0,0,0.2);border-radius:6px;padding:12px;border:1px solid var(--border)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span style="font-size:12px;font-weight:600;color:var(--primary);text-transform:uppercase">Prescribed Items</span>
                <button (click)="clearSelection()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;display:flex"><mat-icon style="font-size:14px;width:14px;height:14px">close</mat-icon></button>
              </div>
              <ul style="margin:0;padding-left:16px;font-size:12px;color:#ccc;display:flex;flex-direction:column;gap:4px">
                @for (item of selectedPrescription.items; track item.id) {
                  <li [style.color]="item.outOfStock ? 'var(--danger)' : 'inherit'">
                    <strong>{{ item.medicineName }}</strong> ({{ item.dosage }}) - {{ item.frequency }} for {{ item.duration }}. Qty: {{ item.quantity }}
                    @if (item.outOfStock) {
                      <span style="font-weight:600;margin-left:4px">(Out of Stock)</span>
                    }
                  </li>
                }
              </ul>
            </div>
          } @else {
            <div style="margin-top:16px;text-align:center;color:var(--text-muted);font-size:13px">Please select a prescription from the left to begin.</div>
          }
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
export class PrescriptionDispenseComponent implements OnInit, OnDestroy {
  searchTerm = '';
  pendingPrescriptions: any[] = [];
  filteredPrescriptions: any[] = [];
  selectedPrescription: any = null;

  cart: CartItem[] = [];
  patientName = '';
  doctorName = '';
  subtotal = 0;
  gstTotal = 0;
  total = 0;

  private pollSubscription?: Subscription;

  constructor(private api: PharmCareService, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadPending();
    // Poll every 10 seconds for new prescriptions
    this.pollSubscription = interval(10000).subscribe(() => {
      this.loadPending();
    });
  }

  ngOnDestroy() {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
    }
  }

  loadPending() {
    this.api.getPendingPrescriptions().subscribe({
      next: (res: any) => {
        const all = res.data?.items || res.data || [];
        this.pendingPrescriptions = all.filter((p: any) => !p.isDispensed);
        this.filterPrescriptions();

        // If the selected prescription was fulfilled elsewhere, clear it safely
        if (this.selectedPrescription) {
          const stillExists = this.pendingPrescriptions.find(p => p.id === this.selectedPrescription.id);
          if (!stillExists) {
            this.clearSelection();
            this.snackBar.open('The selected prescription is no longer available.', 'OK', { duration: 5000 });
          }
        }
        
        this.cdr.detectChanges(); // Force UI to update real-time
      },
      error: () => console.error('Failed to poll pending prescriptions.')
    });
  }

  filterPrescriptions() {
    if (!this.searchTerm) {
      this.filteredPrescriptions = [...this.pendingPrescriptions];
      return;
    }
    const s = this.searchTerm.toLowerCase();
    this.filteredPrescriptions = this.pendingPrescriptions.filter(p => 
      p.patientName.toLowerCase().includes(s) || 
      (p.doctorName && p.doctorName.toLowerCase().includes(s))
    );
  }

  clearSelection() {
    this.selectedPrescription = null;
    this.patientName = '';
    this.doctorName = '';
    this.cart = [];
    this.calculateTotals();
  }

  selectPrescription(p: any) {
    this.clearSelection();
    this.selectedPrescription = p;
    this.patientName = p.patientName;
    this.doctorName = p.doctorName;

    // Auto-process the prescribed items into the cart
    if (p.items && p.items.length > 0) {
      p.items.forEach((item: any) => {
        item.outOfStock = false; // reset flag
        
        // Automatically search for the prescribed medicine
        this.api.getMedicines(item.medicineName).subscribe((res: any) => {
          const meds = res.data || [];
          // Find the best match with stock
          const match = meds.find((m: any) => m.name.toLowerCase() === item.medicineName.toLowerCase() && m.totalStock > 0) 
                     || meds.find((m: any) => m.totalStock > 0);
                     
            if (match && match.totalStock > 0) {
              this.addToCart(match, item.quantity);
            } else {
              item.outOfStock = true;
              this.snackBar.open(`Prescribed item out of stock: ${item.medicineName}`, 'OK', { duration: 5000 });
            }
            this.cdr.detectChanges(); // Force UI to update as each prescribed item loads
          });
      });
    }
  }

  addToCart(m: Medicine, requestedQty: number = 1) {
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
      prescriptionId: this.selectedPrescription?.id,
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
        this.clearSelection();
        this.loadPending(); // Refresh list to remove the dispensed one
        this.cdr.detectChanges(); // Force UI update
      },
      error: (err: any) => this.snackBar.open('Failed to create sale: ' + err.message, 'OK', { duration: 5000 })
    });
  }
}
