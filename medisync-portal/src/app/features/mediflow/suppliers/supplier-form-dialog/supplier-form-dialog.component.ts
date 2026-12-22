import { Component, inject, signal, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediFlowService } from '../../../../core/services/mediflow.service';

@Component({
  selector: 'app-supplier-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dialog-header">
      <h2>{{ isEdit() ? 'Edit Supplier' : 'Add Supplier' }}</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:24px;max-height:75vh;overflow-y:auto">
      <form [formGroup]="form">
        <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
          <mat-label>Supplier Name</mat-label>
          <input matInput formControlName="name" placeholder="E.g. PharmaCorp Inc." />
        </mat-form-field>

        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>Contact Person</mat-label>
            <input matInput formControlName="contactPerson" placeholder="John Doe" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Phone Number</mat-label>
            <input matInput formControlName="phone" placeholder="+1..." />
          </mat-form-field>
        </div>

        <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
          <mat-label>Email Address</mat-label>
          <input matInput type="email" formControlName="email" placeholder="contact@supplier.com" />
        </mat-form-field>

        <mat-form-field appearance="fill" style="width:100%;margin-bottom:16px">
          <mat-label>Address</mat-label>
          <textarea matInput formControlName="address" rows="2" placeholder="Full address..."></textarea>
        </mat-form-field>

        <div class="form-grid form-grid--2col">
          <mat-form-field appearance="fill">
            <mat-label>GST Number</mat-label>
            <input matInput formControlName="gstNumber" placeholder="Tax ID/GST" />
          </mat-form-field>
          <mat-form-field appearance="fill">
            <mat-label>Status</mat-label>
            <mat-select formControlName="isActive">
              <mat-option [value]="true">Active</mat-option>
              <mat-option [value]="false">Inactive</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || form.invalid">
        @if (saving()) { <mat-spinner diameter="16" /> }
        {{ isEdit() ? 'Update Supplier' : 'Add Supplier' }}
      </button>
    </div>
  `
})
export class SupplierFormDialogComponent implements OnInit {
  private api = inject(MediFlowService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<SupplierFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  form!: FormGroup;
  saving = signal(false);
  isEdit = signal(false);

  ngOnInit() {
    this.isEdit.set(!!this.data);
    this.form = this.fb.group({
      name: ['', Validators.required],
      contactPerson: [''],
      email: ['', Validators.email],
      phone: [''],
      address: [''],
      gstNumber: [''],
      isActive: [true]
    });

    if (this.isEdit()) {
      this.form.patchValue(this.data);
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);

    const req = this.isEdit() 
      ? this.api.updateSupplier(this.data.id, this.form.value)
      : this.api.createSupplier(this.form.value);

    req.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit() ? 'Supplier updated!' : 'Supplier added!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error saving supplier.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
