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
import { AuthService } from '../../../../core/services/auth.service';
import { NexCareRoleService } from '../../../../core/services/nexcare-role.service';

const POPULAR_SCANS = [
  { name: 'X-Ray Chest PA View', type: 'X-Ray', price: 500 },
  { name: 'X-Ray KUB', type: 'X-Ray', price: 600 },
  { name: 'MRI Brain', type: 'MRI', price: 7500 },
  { name: 'MRI Cervical Spine', type: 'MRI', price: 7000 },
  { name: 'MRI Lumbar Spine', type: 'MRI', price: 7000 },
  { name: 'CT Scan Brain', type: 'CT Scan', price: 4000 },
  { name: 'CT Scan Abdomen', type: 'CT Scan', price: 6000 },
  { name: 'Ultrasound Whole Abdomen', type: 'Ultrasound', price: 1200 },
  { name: 'Ultrasound Pelvis', type: 'Ultrasound', price: 1000 },
  { name: 'Echocardiogram', type: 'Ultrasound', price: 1800 },
  { name: 'ECG', type: 'ECG', price: 300 }
];

@Pipe({ name: 'filterScans', standalone: true })
export class FilterScansPipe implements PipeTransform {
  transform(scans: any[], searchText: string): any[] {
    if (!scans || !searchText) return scans;
    const lower = searchText.toLowerCase();
    return scans.filter(s => s.name.toLowerCase().includes(lower) || s.type.toLowerCase().includes(lower));
  }
}

@Component({
  selector: 'app-radiology-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatAutocompleteModule, FilterScansPipe],
  template: `
    <div class="dialog-header">
      <h2>Create Radiology Order</h2>
      <button (click)="close()"><mat-icon>close</mat-icon></button>
    </div>

    <mat-dialog-content style="padding:0 24px;max-height:75vh;overflow-y:auto">
      @if (loadingData()) {
        <div style="padding:48px;display:flex;justify-content:center"><mat-spinner diameter="32"/></div>
      } @else {
        <form [formGroup]="form">
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:16px 0 12px">Order Details</div>
          <div class="form-grid form-grid--2col">
            <mat-form-field appearance="fill" [style.grid-column]="(userRole() === 'Admin' || userRole() === 'Doctor') ? 'auto' : '1/-1'">
              <mat-label>Patient</mat-label>
              <mat-select formControlName="patientId">
                @for (p of patients(); track p.id) {
                  <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            
            @if (userRole() === 'Admin') {
              <mat-form-field appearance="fill">
                <mat-label>Ordering Doctor</mat-label>
                <mat-select formControlName="doctorId">
                  @for (d of doctors(); track d.id) {
                    <mat-option [value]="d.id">{{ d.firstName }} {{ d.lastName }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            } @else if (userRole() === 'Doctor') {
              <mat-form-field appearance="fill">
                <mat-label>Ordering Doctor</mat-label>
                <input matInput [value]="doctorName()" readonly />
              </mat-form-field>
            }

            <mat-form-field appearance="fill" style="grid-column:1/-1">
              <mat-label>Clinical Notes / Indications</mat-label>
              <textarea matInput formControlName="notes" rows="2"></textarea>
            </mat-form-field>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:24px 0 32px">
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Scans</div>
            <button type="button" class="btn btn--secondary btn--sm" (click)="addScan()"><mat-icon style="font-size:16px">add</mat-icon> Add Scan</button>
          </div>
          
          <div formArrayName="scans" style="margin-bottom:24px">
            @for (scan of scans.controls; track $index; let i = $index) {
              <div [formGroupName]="i" style="padding:16px;border:1px solid var(--border);border-radius:8px;margin-bottom:16px;position:relative;background:var(--bg-main)">
                <button type="button" (click)="removeScan(i)" style="position:absolute;top:-12px;right:-12px;background:#ef4444;color:white;border:none;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.2);z-index:10"><mat-icon style="font-size:18px;width:18px;height:18px">close</mat-icon></button>
                <div class="form-grid form-grid--2col">
                  <mat-form-field appearance="fill" style="grid-column:1/-1">
                    <mat-label>Scan Name</mat-label>
                    <input matInput formControlName="scanName" placeholder="e.g. MRI Brain" [matAutocomplete]="autoScan" />
                    <mat-autocomplete #autoScan="matAutocomplete" (optionSelected)="onScanSelected($event, i)">
                      @for (s of scanSuggestions | filterScans:scan.get('scanName')?.value; track s.name) {
                        <mat-option [value]="s.name">
                          <div style="display:flex;justify-content:space-between;align-items:center;width:100%;flex:1;">
                            <span>{{ s.name }}</span>
                            <span style="font-size:11px;color:var(--text-muted);margin-left:12px;text-align:right;">{{ s.type }} · ₹{{ s.price }}</span>
                          </div>
                        </mat-option>
                      }
                    </mat-autocomplete>
                  </mat-form-field>
                  
                  <mat-form-field appearance="fill">
                    <mat-label>Modality/Type</mat-label>
                    <input matInput formControlName="scanType" placeholder="e.g. MRI, X-Ray" />
                  </mat-form-field>

                  <mat-form-field appearance="fill">
                    <mat-label>Price (₹)</mat-label>
                    <input matInput type="number" formControlName="price" />
                  </mat-form-field>
                </div>
              </div>
            }
            @if (scans.controls.length === 0) {
              <div class="empty-state" style="padding:32px 24px; border:1px dashed var(--border); border-radius:12px; margin: 12px 0 24px; background: var(--bg-card-2);">
                <p style="margin:0; font-size:14px; font-weight:500;">No scans added.</p>
                <small style="margin-top:6px; display:block;">Click 'Add Scan' to order scans for this patient.</small>
              </div>
            }
          </div>
          
          <div style="display:flex;align-items:center;justify-content:space-between;padding:16px;background:rgba(16,185,129,0.1);border-radius:12px;border:1px solid rgba(16,185,129,0.2);margin-top:16px;margin-bottom:18px">
            <div style="display:flex;align-items:center;gap:12px">
              <mat-icon style="color:#10b981">payments</mat-icon>
              <div>
                <div style="font-weight:600;font-size:14px;color:var(--text-primary)">Total Fee</div>
                <div style="font-size:12px;color:var(--text-muted)">Automatically collected at desk</div>
              </div>
            </div>
            <div style="font-size:18px;font-weight:700;color:#10b981">{{ getTotalFee() | currency:'INR' }}</div>
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || loadingData() || form.invalid || scans.length === 0">
        @if(saving()) { <mat-spinner diameter="20" style="margin-right:8px"></mat-spinner> Saving... } @else { Create Order }
      </button>
    </div>
  `
})
export class RadiologyFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private auth = inject(AuthService);
  private roleService = inject(NexCareRoleService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<RadiologyFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { }

  saving = signal(false);
  loadingData = signal(true);
  patients = signal<any[]>([]);
  doctors = signal<any[]>([]);
  scanSuggestions = POPULAR_SCANS;
  userRole = signal<string>('');
  doctorName = signal<string>('');

  form: FormGroup = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: [null],
    notes: [''],
    scans: this.fb.array([])
  });

  get scans() { return this.form.get('scans') as FormArray; }

  ngOnInit() {
    this.addScan(); // Add one by default
    const currentUser = this.auth.currentUser();
    this.userRole.set(this.roleService.activeRole());

    if (this.userRole() === 'Admin') {
      this.form.get('doctorId')?.setValidators([Validators.required]);
      this.form.get('doctorId')?.updateValueAndValidity();
    }

    if (this.userRole() === 'Doctor' && currentUser) {
      this.api.getDoctorByUserId(currentUser.id).subscribe({
        next: (myDocRes) => {
          const myDoctorRecord = myDocRes.data;
          if (myDoctorRecord) {
            this.form.patchValue({ doctorId: myDoctorRecord.id });
            this.doctorName.set(`Dr. ${myDoctorRecord.firstName} ${myDoctorRecord.lastName}`);
            
            const filterDocId = myDoctorRecord.doctorCode === 'DR-ADMIN' ? undefined : myDoctorRecord.id;
            
            this.api.getPatients(1, 100, undefined, filterDocId).subscribe({
              next: (pRes) => {
                this.patients.set(pRes.data.items);
                this.loadingData.set(false);
              },
              error: () => this.loadingData.set(false)
            });
          } else {
            this.doctorName.set(currentUser.fullName);
            this.fetchPatientsUnfiltered();
          }
        },
        error: () => {
          this.doctorName.set(currentUser.fullName);
          this.fetchPatientsUnfiltered();
        }
      });
    } else {
      this.fetchPatientsUnfiltered();
    }
  }

  fetchPatientsUnfiltered() {
    this.api.getPatients(1, 100).subscribe({
      next: (pRes) => {
        this.patients.set(pRes.data.items);
        if (this.userRole() === 'Admin') {
          this.api.getDoctors(1, 100).subscribe({
            next: (dRes) => {
              this.doctors.set(dRes.data.items);
              this.loadingData.set(false);
            },
            error: () => this.loadingData.set(false)
          });
        } else {
          this.loadingData.set(false);
        }
      },
      error: () => this.loadingData.set(false)
    });
  }

  onScanSelected(event: any, index: number) {
    const scanName = event.option.value;
    const scanInfo = this.scanSuggestions.find(s => s.name === scanName);
    if (scanInfo) {
      const scanGroup = this.scans.at(index) as FormGroup;
      scanGroup.patchValue({
        scanType: scanInfo.type,
        price: scanInfo.price
      });
    }
  }

  addScan() {
    this.scans.push(this.fb.group({
      scanName: ['', Validators.required],
      scanType: [''],
      price: [0, [Validators.required, Validators.min(0)]]
    }));
  }

  removeScan(index: number) { this.scans.removeAt(index); }

  getTotalFee(): number {
    return this.scans.controls.reduce((sum, ctrl) => sum + (ctrl.get('price')?.value || 0), 0);
  }

  save() {
    if (this.form.invalid || this.scans.length === 0) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields.', 'OK', { duration: 4000 });
      return;
    }

    this.saving.set(true);
    const formVal = this.form.value;
    
    if (!formVal.doctorId) {
      formVal.doctorId = null;
    }

    const payload = {
      ...formVal,
      totalFee: this.getTotalFee(),
      isPaid: true
    };

    this.api.createRadiologyOrder(payload).subscribe({
      next: () => {
        this.snackBar.open('Radiology order created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error creating radiology order.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
