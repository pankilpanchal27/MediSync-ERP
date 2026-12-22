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

const POPULAR_TESTS = [
  { name: 'Complete Blood Count', code: 'CBC', category: 'Hematology', price: 450 },
  { name: 'Lipid Profile', code: 'LIPID', category: 'Biochemistry', price: 800 },
  { name: 'Liver Function Test', code: 'LFT', category: 'Biochemistry', price: 750 },
  { name: 'Kidney Function Test', code: 'KFT', category: 'Biochemistry', price: 700 },
  { name: 'Fasting Blood Sugar', code: 'FBS', category: 'Pathology', price: 150 },
  { name: 'Post Prandial Blood Sugar', code: 'PPBS', category: 'Pathology', price: 150 },
  { name: 'HbA1c', code: 'HBA1C', category: 'Pathology', price: 600 },
  { name: 'Thyroid Profile', code: 'THYROID', category: 'Endocrinology', price: 950 },
  { name: 'Vitamin D (25-OH)', code: 'VITD', category: 'Immunology', price: 1200 },
  { name: 'Vitamin B12', code: 'VITB12', category: 'Immunology', price: 1000 },
  { name: 'Urine Routine & Microscopy', code: 'URINE-RM', category: 'Clinical Pathology', price: 200 }
];

@Pipe({ name: 'filterTests', standalone: true })
export class FilterTestsPipe implements PipeTransform {
  transform(tests: any[], searchText: string): any[] {
    if (!tests || !searchText) return tests;
    const lower = searchText.toLowerCase();
    return tests.filter(t => t.name.toLowerCase().includes(lower) || t.code.toLowerCase().includes(lower));
  }
}

@Component({
  selector: 'app-lab-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatAutocompleteModule, FilterTestsPipe],
  template: `
    <div class="dialog-header">
      <h2>Create Lab Order</h2>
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
              <mat-label>Patient *</mat-label>
              <mat-select formControlName="patientId">
                @for (p of patients(); track p.id) {
                  <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            
            @if (userRole() === 'Admin') {
              <mat-form-field appearance="fill">
                <mat-label>Ordering Doctor *</mat-label>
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
              <mat-label>Notes for Lab Technician</mat-label>
              <textarea matInput formControlName="notes" rows="2"></textarea>
            </mat-form-field>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:24px 0 32px">
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Lab Tests</div>
            <button type="button" class="btn btn--secondary btn--sm" (click)="addTest()"><mat-icon style="font-size:16px">add</mat-icon> Add Test</button>
          </div>
          
          <div formArrayName="tests" style="margin-bottom:24px">
            @for (test of tests.controls; track $index; let i = $index) {
              <div [formGroupName]="i" style="padding:16px;border:1px solid var(--border);border-radius:8px;margin-bottom:16px;position:relative;background:var(--bg-main)">
                <button type="button" (click)="removeTest(i)" style="position:absolute;top:-12px;right:-12px;background:#ef4444;color:white;border:none;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.2);z-index:10"><mat-icon style="font-size:18px;width:18px;height:18px">close</mat-icon></button>
                <div class="form-grid form-grid--2col">
                  <mat-form-field appearance="fill" floatLabel="always">
                    <mat-label>Test Name *</mat-label>
                    <input matInput formControlName="testName" placeholder="e.g. Complete Blood Count" [matAutocomplete]="autoTest" />
                    <mat-autocomplete #autoTest="matAutocomplete" (optionSelected)="onTestSelected($event, i)">
                      @for (t of testSuggestions | filterTests: test.get('testName')?.value; track t.code) {
                        <mat-option [value]="t.name">{{ t.name }} ({{ t.code }})</mat-option>
                      }
                    </mat-autocomplete>
                  </mat-form-field>
                  <mat-form-field appearance="fill" floatLabel="always">
                    <mat-label>Test Code</mat-label>
                    <input matInput formControlName="testCode" placeholder="e.g. CBC" />
                  </mat-form-field>
                  <mat-form-field appearance="fill" floatLabel="always">
                    <mat-label>Category</mat-label>
                    <input matInput formControlName="category" placeholder="Hematology" />
                  </mat-form-field>
                  <mat-form-field appearance="fill">
                    <mat-label>Price (₹)</mat-label>
                    <input matInput type="number" formControlName="price" />
                  </mat-form-field>
                </div>
              </div>
            }
            @if (tests.controls.length === 0) {
              <div class="empty-state" style="padding:32px 24px; border:1px dashed var(--border); border-radius:12px; margin: 12px 0 24px; background: var(--bg-card-2);">
                <p style="margin:0; font-size:14px; font-weight:500;">No tests added.</p>
                <small style="margin-top:6px; display:block;">Click 'Add Test' to order tests for this patient.</small>
              </div>
            }
            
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
          </div>
        </form>
      }
    </mat-dialog-content>

    <div class="dialog-footer">
      <button class="btn btn--secondary" (click)="close()">Cancel</button>
      <button class="btn btn--primary" (click)="save()" [disabled]="saving() || loadingData()">
        @if (saving()) { <mat-spinner diameter="16" /> }
        Create Order
      </button>
    </div>
  `
})
export class LabFormDialogComponent implements OnInit {
  private api = inject(NexCareApiService);
  private auth = inject(AuthService);
  private roleService = inject(NexCareRoleService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<LabFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { }

  saving = signal(false);
  loadingData = signal(true);
  patients = signal<any[]>([]);
  doctors = signal<any[]>([]);
  testSuggestions = POPULAR_TESTS;
  userRole = signal<string>('');
  doctorName = signal<string>('');

  form: FormGroup = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: [null], // dynamically set requirements based on role
    notes: [''],
    tests: this.fb.array([])
  });

  get tests() { return this.form.get('tests') as FormArray; }

  ngOnInit() {
    this.addTest(); // Add one by default
    const currentUser = this.auth.currentUser();
    this.userRole.set(this.roleService.activeRole());

    if (this.userRole() === 'Admin') {
      this.form.get('doctorId')?.setValidators([Validators.required]);
      this.form.get('doctorId')?.updateValueAndValidity();
    }

    if (this.userRole() === 'Doctor' && currentUser) {
      // For doctor, fetch their profile, then fetch only their specific patients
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
      // Admin or other roles fetch all patients and doctors if needed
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

  onTestSelected(event: any, index: number) {
    const testName = event.option.value;
    const testInfo = this.testSuggestions.find(t => t.name === testName);
    if (testInfo) {
      const testGroup = this.tests.at(index) as FormGroup;
      testGroup.patchValue({
        testCode: testInfo.code,
        category: testInfo.category,
        price: testInfo.price
      });
    }
  }

  addTest() {
    this.tests.push(this.fb.group({
      testName: ['', Validators.required],
      testCode: [''],
      category: [''],
      price: [0, [Validators.required, Validators.min(0)]]
    }));
  }

  removeTest(index: number) { this.tests.removeAt(index); }

  getTotalFee(): number {
    return this.tests.controls.reduce((sum, ctrl) => sum + (ctrl.get('price')?.value || 0), 0);
  }

  save() {
    if (this.form.invalid || this.tests.length === 0) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in all required fields.', 'OK', { duration: 4000 });
      return;
    }

    this.saving.set(true);
    const formVal = this.form.value;
    
    // If doctorId is empty or not provided, make it null
    if (!formVal.doctorId) {
      formVal.doctorId = null;
    }

    const payload = {
      ...formVal,
      totalFee: this.getTotalFee(),
      isPaid: true
    };

    this.api.createLabOrder(payload).subscribe({
      next: () => {
        this.snackBar.open('Lab order created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(err.error?.message || 'Error creating lab order.', 'OK', { duration: 3000 });
      }
    });
  }

  close() { this.dialogRef.close(); }
}
