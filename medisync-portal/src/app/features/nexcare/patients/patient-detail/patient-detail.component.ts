import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { NexCareApiService } from '../../../../core/services/nexcare-api.service';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatTabsModule, MatIconModule, MatProgressSpinnerModule, MatButtonModule, DatePipe],
  template: `
    <div class="animate-fade-in">
      <div class="page-header">
        <div style="display:flex;align-items:center;gap:12px">
          <a routerLink="/nexcare/patients" class="btn btn--secondary btn--sm"><mat-icon>arrow_back</mat-icon></a>
          <div>
            <div class="page-header__title">{{ patient()?.firstName }} {{ patient()?.lastName }}</div>
            <div class="page-header__subtitle">{{ patient()?.patientCode }} · {{ patient()?.age }} yrs · {{ patient()?.gender }}</div>
          </div>
        </div>
        <span [class]="patient()?.isActive ? 'badge badge--success' : 'badge badge--danger'">
          {{ patient()?.isActive ? 'Active' : 'Inactive' }}
        </span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><mat-spinner diameter="40"/></div>
      } @else if (patient()) {
        <!-- Patient Info Cards -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-bottom:24px">
          <div class="card">
            <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;font-weight:600;margin-bottom:12px">Contact Information</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
              <div><span style="color:var(--text-muted)">Phone: </span>{{ patient()?.phone || '—' }}</div>
              <div><span style="color:var(--text-muted)">Email: </span>{{ patient()?.email || '—' }}</div>
              <div><span style="color:var(--text-muted)">City: </span>{{ patient()?.city || '—' }}</div>
              <div><span style="color:var(--text-muted)">Address: </span>{{ patient()?.address || '—' }}</div>
            </div>
          </div>

          <div class="card">
            <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;font-weight:600;margin-bottom:12px">Medical Details</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
              <div><span style="color:var(--text-muted)">Blood Group: </span>
                <span class="badge badge--danger">{{ patient()?.bloodGroup?.replace('Pos', '+')?.replace('Neg', '-') || 'Unknown' }}</span>
              </div>
              <div><span style="color:var(--text-muted)">DOB: </span>{{ patient()?.dateOfBirth | date:'d MMM yyyy' }}</div>
              <div><span style="color:var(--text-muted)">Allergies: </span>{{ patient()?.allergies || 'None' }}</div>
              <div><span style="color:var(--text-muted)">Chronic Conditions: </span>{{ patient()?.chronicConditions || 'None' }}</div>
            </div>
          </div>

          <div class="card">
            <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;font-weight:600;margin-bottom:12px">Emergency Contact</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
              <div><span style="color:var(--text-muted)">Name: </span>{{ patient()?.emergencyContactName || '—' }}</div>
              <div><span style="color:var(--text-muted)">Phone: </span>{{ patient()?.emergencyContactPhone || '—' }}</div>
              <div><span style="color:var(--text-muted)">Relation: </span>{{ patient()?.emergencyContactRelation || '—' }}</div>
            </div>
          </div>
        </div>

        <!-- Tabs: Appointments, EMR, Prescriptions, Bills, Lab -->
        <mat-tab-group>
          <mat-tab label="📅 Appointments">
            <div style="padding:16px 0">
              @for (appt of appointments(); track appt.id) {
                <div class="card" style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <div>
                      <div style="font-weight:600">{{ appt.doctorName }}</div>
                      <div style="font-size:12px;color:var(--text-muted)">{{ appt.appointmentDateTime | date:'d MMM yyyy, h:mm a' }} · Token: {{ appt.tokenNumber }}</div>
                    </div>
                    <span [ngClass]="getStatusClass(appt.status)">{{ appt.status }}</span>
                  </div>
                  @if (appt.reason) { <div style="margin-top:8px;font-size:12px;color:var(--text-secondary)">{{ appt.reason }}</div> }
                </div>
              }
              @if (appointments().length === 0) { <div class="empty-state"><mat-icon>calendar_today</mat-icon><p>No appointments found</p></div> }
            </div>
          </mat-tab>

          <mat-tab label="📋 EMR / Records">
            <div style="padding:16px 0">
              @for (emr of emrRecords(); track emr.id) {
                <div class="card" style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <div style="font-weight:600">{{ emr.doctorName }}</div>
                    <div style="font-size:12px;color:var(--text-muted)">{{ emr.visitDate | date:'d MMM yyyy' }}</div>
                  </div>
                  @if (emr.diagnosis) { <div style="font-size:13px"><strong>Diagnosis:</strong> {{ emr.diagnosis }}</div> }
                  @if (emr.bloodPressure || emr.pulseRate) {
                    <div style="display:flex;gap:16px;margin-top:8px;font-size:12px;color:var(--text-muted)">
                      @if (emr.bloodPressure) { <span>BP: {{ emr.bloodPressure }}</span> }
                      @if (emr.pulseRate) { <span>Pulse: {{ emr.pulseRate }} bpm</span> }
                      @if (emr.temperatureCelsius) { <span>Temp: {{ emr.temperatureCelsius }}°C</span> }
                    </div>
                  }
                </div>
              }
              @if (emrRecords().length === 0) { <div class="empty-state"><mat-icon>medical_information</mat-icon><p>No EMR records</p></div> }
            </div>
          </mat-tab>

          <mat-tab label="💊 Prescriptions">
            <div style="padding:16px 0">
              @for (rx of prescriptions(); track rx.id) {
                <div class="card" style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                    <div style="font-weight:600">{{ rx.doctorName }}</div>
                    <div style="display:flex;gap:8px;align-items:center">
                      <div style="font-size:12px;color:var(--text-muted)">{{ rx.prescriptionDate | date:'d MMM yyyy' }}</div>
                      <span [class]="rx.isDispensed ? 'badge badge--success' : 'badge badge--warning'">{{ rx.isDispensed ? 'Dispensed' : 'Pending' }}</span>
                    </div>
                  </div>
                  @for (item of rx.items; track item.id) {
                    <div style="font-size:12px;padding:4px 0;border-bottom:1px solid var(--border);color:var(--text-secondary)">
                      <strong style="color:var(--text-primary)">{{ item.medicineName }}</strong> · {{ item.dosage }} · {{ item.frequency }} · {{ item.duration }}
                    </div>
                  }
                </div>
              }
              @if (prescriptions().length === 0) { <div class="empty-state"><mat-icon>medication</mat-icon><p>No prescriptions</p></div> }
            </div>
          </mat-tab>

          <mat-tab label="🧪 Lab Orders">
            <div style="padding:16px 0">
              @for (o of labOrders(); track o.id) {
                <div class="card" style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                    <div>
                      <div style="font-weight:600">{{ o.orderNumber }}</div>
                      <div style="font-size:12px;color:var(--text-muted)">{{ o.orderDate | date:'d MMM yyyy' }}</div>
                    </div>
                    <span class="badge" [ngClass]="{'badge--success': o.status === 'Completed', 'badge--warning': o.status !== 'Completed'}">{{ o.status }}</span>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:4px">
                    @for (t of o.tests; track t.id) { <span class="badge badge--gray" style="font-size:10px">{{ t.testName }}</span> }
                  </div>
                </div>
              }
              @if (labOrders().length === 0) { <div class="empty-state"><mat-icon>biotech</mat-icon><p>No lab orders</p></div> }
            </div>
          </mat-tab>

          <mat-tab label="🩻 Radiology Orders">
            <div style="padding:16px 0">
              @for (o of radiologyOrders(); track o.id) {
                <div class="card" style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                    <div>
                      <div style="font-weight:600">{{ o.orderNumber }}</div>
                      <div style="font-size:12px;color:var(--text-muted)">{{ o.orderDate | date:'d MMM yyyy' }}</div>
                    </div>
                    <span class="badge" [ngClass]="{'badge--success': o.status === 'Completed', 'badge--warning': o.status !== 'Completed'}">{{ o.status }}</span>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:4px">
                    @for (s of o.scans; track s.id) { <span class="badge badge--gray" style="font-size:10px">{{ s.scanName }}</span> }
                  </div>
                </div>
              }
              @if (radiologyOrders().length === 0) { <div class="empty-state"><mat-icon>medical_services</mat-icon><p>No radiology orders</p></div> }
            </div>
          </mat-tab>
        </mat-tab-group>
      }
    </div>
  `
})
export class PatientDetailComponent implements OnInit {
  private api = inject(NexCareApiService);
  private route = inject(ActivatedRoute);

  loading = signal(true);
  patient = signal<any>(null);
  appointments = signal<any[]>([]);
  emrRecords = signal<any[]>([]);
  prescriptions = signal<any[]>([]);
  labOrders = signal<any[]>([]);
  radiologyOrders = signal<any[]>([]);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getPatient(id).subscribe(res => {
      this.patient.set(res.data);
      this.loading.set(false);
      this.loadRelated(id);
    });
  }

  loadRelated(id: string) {
    this.api.getAppointments({ patientId: id, pageSize: 50 }).subscribe(res => this.appointments.set(res.data.items));
    this.api.getEMRByPatient(id).subscribe(res => this.emrRecords.set(res.data));
    this.api.getPrescriptionsByPatient(id).subscribe(res => this.prescriptions.set(res.data));
    this.api.getLabOrders({ patientId: id, pageSize: 50 }).subscribe(res => this.labOrders.set(res.data.items));
    this.api.getRadiologyOrders({ patientId: id, pageSize: 50 }).subscribe(res => this.radiologyOrders.set(res.data.items));
  }

  getStatusClass(status: string): string {
    const map: any = { Scheduled: 'badge badge--info', Confirmed: 'badge badge--purple', InProgress: 'badge badge--warning', Completed: 'badge badge--success', Cancelled: 'badge badge--danger', NoShow: 'badge badge--gray' };
    return map[status] || 'badge badge--gray';
  }
}
