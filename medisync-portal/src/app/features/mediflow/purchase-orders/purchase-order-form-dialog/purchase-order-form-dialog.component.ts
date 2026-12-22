import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-purchase-order-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>Create Purchase Order</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Order Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Supplier</mat-label>
              <mat-select formControlName="supplierId">
                @for (s of suppliers(); track s.id) {
                  <mat-option [value]="s.id">{{ s.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Order Date</mat-label>
              <input matInput type="date" formControlName="orderDate" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Expected Delivery</mat-label>
              <input matInput type="date" formControlName="expectedDeliveryDate" />
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes" placeholder="Any special instructions..." />
            </mat-form-field>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:flex-end;margin:24px 0 12px">
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">Order Items</div>
            <button type="button" (click)="addItem()" style="background:none;border:none;color:var(--primary);cursor:pointer;font-size:13px;font-weight:600;display:flex;align-items:center;gap:4px">
              <mat-icon style="font-size:16px;width:16px;height:16px">add</mat-icon> Add Item
            </button>
          </div>

          <div formArrayName="items" style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px">
            @for (item of items.controls; track $index; let i = $index) {
              <div [formGroupName]="i" style="display:flex;gap:12px;align-items:center;background:var(--bg-card-2);padding:12px;border-radius:8px;border:1px solid var(--border)">
                
                <mat-form-field appearance="fill" style="flex:2;margin-bottom:-1.25em">
                  <mat-label>Medicine</mat-label>
                  <mat-select formControlName="medicineId">
                    @for (m of medicines(); track m.id) {
                      <mat-option [value]="m.id">{{ m.name }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                
                <mat-form-field appearance="fill" style="flex:1;margin-bottom:-1.25em">
                  <mat-label>Quantity</mat-label>
                  <input matInput type="number" formControlName="orderedQty" />
                </mat-form-field>
                
                <mat-form-field appearance="fill" style="flex:1;margin-bottom:-1.25em">
                  <mat-label>Unit Price</mat-label>
                  <input matInput type="number" formControlName="unitPrice" />
                </mat-form-field>
                
                <mat-form-field appearance="fill" style="flex:1;margin-bottom:-1.25em">
                  <mat-label>GST %</mat-label>
                  <mat-select formControlName="gstRate">
                    <mat-option [value]="0">0%</mat-option>
                    <mat-option [value]="5">5%</mat-option>
                    <mat-option [value]="12">12%</mat-option>
                    <mat-option [value]="18">18%</mat-option>
                  </mat-select>
                </mat-form-field>
                
                <button type="button" (click)="removeItem(i)" style="background:none;border:none;color:var(--danger);cursor:pointer;padding:8px">
                  <mat-icon>remove_circle_outline</mat-icon>
                </button>
              </div>
            }
            @if (items.length === 0) {
              <div style="text-align:center;padding:24px;border:1px dashed rgba(255,255,255,0.2);border-radius:8px;color:var(--text-muted);font-size:13px">
                No items added. Click "Add Item" to start adding products to this PO.
              </div>
            }
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || loadingData() || items.length === 0">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Create PO
      </button>
    </div>
  `
})
export class PurchaseOrderFormDialogComponent implements OnInit {
  private api = inject(MediFlowService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<PurchaseOrderFormDialogComponent>);

  saving = signal(false);
  loadingData = signal(true);
  medicines = signal<any[]>([]);
  suppliers = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    supplierId: ['', Validators.required],
    orderDate: [new Date().toISOString().split('T')[0], Validators.required],
    expectedDeliveryDate: [''],
    notes: [''],
    items: this.fb.array([])
  });

  get items() {
    return this.form.get('items') as FormArray;
  }

  ngOnInit() {
    this.api.getMedicines().subscribe({
      next: (mRes: any) => {
        this.medicines.set(mRes.data || []);
        this.api.getSuppliers().subscribe({
          next: (sRes: any) => {
            this.suppliers.set(sRes.data || []);
            this.loadingData.set(false);
          },
          error: () => this.loadingData.set(false)
        });
      },
      error: () => this.loadingData.set(false)
    });
  }

  addItem() {
    this.items.push(this.fb.group({
      medicineId: ['', Validators.required],
      orderedQty: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      gstRate: [12, Validators.required]
    }));
  }

  removeItem(index: number) {
    this.items.removeAt(index);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields.', 'OK', { duration: 3000 });
      return;
    }
    
    if (this.items.length === 0) {
      this.snackBar.open('Please add at least one item.', 'OK', { duration: 3000 });
      return;
    }
    
    this.saving.set(true);
    this.api.createPurchaseOrder(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Purchase Order created successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err: any) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error creating PO.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
