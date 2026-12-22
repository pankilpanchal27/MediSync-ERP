import { Component, inject, signal, Inject, OnInit, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';

@Pipe({ name: 'filterMedicines', standalone: true })
export class FilterMedicinesPipe implements PipeTransform {
  transform(medicines: any[], searchText: string): any[] {
    if (!medicines || !searchText) return medicines;
    const lower = searchText.toLowerCase();
    return medicines.filter(m => m.name.toLowerCase().includes(lower));
  }
}

@Component({
  selector: 'app-prescription-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatAutocompleteModule, FilterMedicinesPipe],
  template: `
    <div class="dialog-header">
      <h2>Create Prescription</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Patient & Doctor</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill">
              <mat-label>Patient *</mat-label>
              <mat-select formControlName="patientId">
                @for (p of patients(); track p.id) {
                  <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill">
              <mat-label>Doctor *</mat-label>
              <mat-select formControlName="doctorId">
                @for (d of doctors(); track d.id) {
                  <mat-option [value]="d.id">{{ d.firstName }} {{ d.lastName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Additional Notes</mat-label>
              <textarea matInput formControlName="notes" rows="2"></textarea>
            </mat-form-field>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:24px 0 12px">
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Medications</div>
            <button type="button" class="btn btn--secondary btn--sm" (click)="addItem()"><mat-icon style="font-size:16px">add</mat-icon> Add Medicine</button>
          </div>
          
          <div formArrayName="items" style="margin-bottom:24px">
            @for (item of items.controls; track $index; let i = $index) {
              <div [formGroupName]="i" style="padding:16px;border:1px solid var(--border);border-radius:8px;margin-bottom:16px;position:relative;background:var(--bg-main)">
                <button type="button" (click)="removeItem(i)" style="position:absolute;top:-12px;right:-12px;background:#ef4444;color:white;border:none;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.2);z-index:10"><mat-icon style="font-size:18px;width:18px;height:18px">close</mat-icon></button>
                <div class="form-grid form-grid--3col">
                  <mat-form-field appearance="fill" style="grid-column:1/3">
                    <mat-label>Medicine Name *</mat-label>
                    <input matInput formControlName="medicineName" [matAutocomplete]="autoMedicine" />
                    <mat-autocomplete #autoMedicine="matAutocomplete" (optionSelected)="onMedicineSelected($event, i)">
                      @for (med of medicines() | filterMedicines: item.get('medicineName')?.value; track med.id) {
                        <mat-option [value]="med.name">{{ med.name }} - {{ med.unit || 'Unit' }}</mat-option>
                      }
                    </mat-autocomplete>
                  </mat-form-field>
                  <mat-form-field appearance="fill">
                    <mat-label>Generic Name</mat-label>
                    <input matInput formControlName="genericName" />
                  </mat-form-field>
                  
                  <mat-form-field appearance="fill">
                    <mat-label>Dosage (e.g., 500mg) *</mat-label>
                    <input matInput formControlName="dosage" />
                  </mat-form-field>
                  <mat-form-field appearance="fill">
                    <mat-label>Frequency *</mat-label>
                    <input matInput formControlName="frequency" placeholder="1-0-1" />
                  </mat-form-field>
                  <mat-form-field appearance="fill">
                    <mat-label>Duration *</mat-label>
                    <input matInput formControlName="duration" placeholder="5 Days" />
                  </mat-form-field>
                  
                  <mat-form-field appearance="fill" style="grid-column:1/3">
                    <mat-label>Instructions</mat-label>
                    <input matInput formControlName="instructions" placeholder="After meals" />
                  </mat-form-field>
                  <mat-form-field appearance="fill">
                    <mat-label>Quantity *</mat-label>
                    <input matInput type="number" formControlName="quantity" />
                  </mat-form-field>
                </div>
              </div>
            }
            @if (items.controls.length === 0) {
              <div class="empty-state" style="padding:32px 24px; border:1px dashed var(--border); border-radius:12px; margin: 12px 0 24px; background: var(--bg-card-2);">
                <p style="margin:0; font-size:14px; font-weight:500;">No medicines added.</p>
                <small style="margin-top:6px; display:block;">Click 'Add Medicine' to add items to this prescription.</small>
              </div>
            }
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Create Prescription
      </button>
    </div>
  `
})
export class PrescriptionFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<PrescriptionFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  saving = signal(false);
  loadingData = signal(true);
  patients = signal<any[]>([]);
  doctors = signal<any[]>([]);
  medicines = signal<any[]>([]);

  form: FormGroup = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: ['', Validators.required],
    notes: [''],
    items: this.fb.array([])
  });

  get items() { return this.form.get('items') as FormArray; }

  ngOnInit() {
    this.addItem(); // Add one by default
    this.api.getPatients(1, 100).subscribe({
      next: (pRes) => {
        this.patients.set(pRes.data.items);
        this.api.getDoctors(1, 100).subscribe({
          next: (dRes) => {
            this.doctors.set(dRes.data.items);
            this.api.getMedicines().subscribe({
              next: (mRes) => {
                this.medicines.set(mRes.data.items || mRes.data);
                this.loadingData.set(false);
              },
              error: () => this.loadingData.set(false)
            });
          },
          error: () => this.loadingData.set(false)
        });
      },
      error: () => this.loadingData.set(false)
    });
  }

  onMedicineSelected(event: any, index: number) {
    const medName = event.option.value;
    const med = this.medicines().find(m => m.name === medName);
    if (med) {
      const itemGroup = this.items.at(index) as FormGroup;
      
      const strengthMatch = med.name.match(/\d+(mg|ml|g|mcg|iu)/i);
      const strength = strengthMatch ? strengthMatch[0] : '';
      const dosageVal = strength ? `${strength} (${med.unit || 'Unit'})` : (med.unit || '');
      
      itemGroup.patchValue({
        genericName: med.genericName || '',
        dosage: dosageVal
      });
    }
  }

  addItem() {
    this.items.push(this.fb.group({
      medicineName: ['', Validators.required],
      genericName: [''],
      dosage: ['', Validators.required],
      frequency: ['', Validators.required],
      duration: ['', Validators.required],
      instructions: [''],
      quantity: [1, [Validators.required, Validators.min(1)]]
    }));
  }

  removeItem(index: number) { this.items.removeAt(index); }

  save() {
    if (this.form.invalid || this.items.length === 0) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields (marked with *).', 'OK', { duration: 4000 });
      return;
    }
    
    this.saving.set(true);
    
    this.api.createPrescription(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('Prescription created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => { 
        this.saving.set(false); 
        this.snackBar.open(err.error?.message || 'Error creating prescription.', 'OK', { duration: 3000 }); 
      }
    });
  }

  close() { this.dialogRef.close(); }
}
