import { Component, inject, signal, Inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService, PurchaseOrder } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-goods-receipt-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>Receive Goods (GRN)</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:24px;max-height:75vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;margin-bottom:24px">
        <div>
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600">PO Number</div>
          <div style="font-size:18px;font-weight:700;color:var(--text-primary)">{{ po.poNumber }}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600">Supplier</div>
          <div style="font-size:16px;font-weight:600;color:var(--text-primary)">{{ po.supplierName }}</div>
        </div>
      </div>

      <div style="background:rgba(88,166,255,0.05);border-left:3px solid var(--info);padding:12px 16px;border-radius:4px;margin-bottom:24px;font-size:13px;color:var(--text-muted)">
        Enter the received quantities, batch numbers, and expiry dates. Items with a received quantity of 0 will not be added to stock.
      </div>

      <form [formGroup]="form">
        <div formArrayName="items" style="display:flex;flex-direction:column;gap:16px;margin-bottom:24px">
          @for (item of items.controls; track $index; let i = $index) {
            <div [formGroupName]="i" style="background:var(--bg-card-2);padding:16px;border-radius:12px;border:1px solid var(--border)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--border)">
                <div style="font-weight:600;font-size:15px;color:var(--text-primary)">{{ po.items[i].medicineName }}</div>
                <div style="font-size:13px;color:var(--text-muted)">
                  Ordered: <span style="font-weight:600;color:var(--text-primary)">{{ po.items[i].orderedQty }}</span> | 
                  Prev. Rcvd: <span style="font-weight:600;color:var(--text-primary)">{{ po.items[i].receivedQty }}</span>
                </div>
              </div>

              <div class="form-grid form-grid--2col" style="gap:12px">
                <mat-form-field appearance="fill" floatLabel="always" style="margin-bottom:-1.25em">
                  <mat-label>Received Qty</mat-label>
                  <input matInput type="number" formControlName="receivedQty" />
                </mat-form-field>
                <mat-form-field appearance="fill" floatLabel="always" style="margin-bottom:-1.25em">
                  <mat-label>Batch Number</mat-label>
                  <input matInput formControlName="batchNo" placeholder="E.g. BT-9921" />
                </mat-form-field>
                <mat-form-field appearance="fill" floatLabel="always" style="margin-bottom:-1.25em">
                  <mat-label>Mfg Date</mat-label>
                  <input matInput type="date" formControlName="mfgDate" />
                </mat-form-field>
                <mat-form-field appearance="fill" floatLabel="always" style="margin-bottom:-1.25em">
                  <mat-label>Expiry Date</mat-label>
                  <input matInput type="date" formControlName="expiryDate" />
                </mat-form-field>
              </div>
            </div>
          }
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Receive Stock
      </button>
    </div>
  `
})
export class GoodsReceiptFormDialogComponent implements OnInit {
  private api = inject(MediFlowService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<GoodsReceiptFormDialogComponent>);

  po!: PurchaseOrder;
  saving = signal(false);
  form!: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public data: PurchaseOrder) {}

  ngOnInit() {
    this.po = this.data;
    
    // Create form array
    const itemControls = this.po.items.map((item: any) => {
      const remaining = item.orderedQty - item.receivedQty;
      return this.fb.group({
        purchaseOrderItemId: [item.id, Validators.required],
        receivedQty: [remaining, [Validators.required, Validators.min(0), Validators.max(remaining)]],
        batchNo: [''],
        mfgDate: [''],
        expiryDate: ['']
      });
    });

    this.form = this.fb.group({
      items: this.fb.array(itemControls)
    });
  }

  get items() {
    return this.form.get('items') as FormArray;
  }

  save() {
    const itemsValue = this.form.value.items;
    let isManualValid = true;

    for (let i = 0; i < itemsValue.length; i++) {
      const item = itemsValue[i];
      if (item.receivedQty > 0) {
        if (!item.batchNo || !item.mfgDate || !item.expiryDate) {
          isManualValid = false;
          this.items.at(i).markAllAsTouched();
        }
      }
    }

    if (this.form.invalid || !isManualValid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill Batch, Mfg, and Expiry dates for all received items.', 'OK', { duration: 3000 });
      return;
    }

    const payloadItems = this.form.value.items.filter((i: any) => i.receivedQty > 0);
    if (payloadItems.length === 0) {
      this.snackBar.open('Please receive at least one item.', 'OK', { duration: 3000 });
      return;
    }

    this.saving.set(true);
    this.api.receiveGoods(this.po.id, payloadItems).subscribe({
      next: () => {
        this.snackBar.open('Goods received successfully!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err: any) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error receiving goods', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
