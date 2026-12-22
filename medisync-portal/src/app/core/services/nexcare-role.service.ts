import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export type NexCarePermission =
  | 'viewDashboard'
  | 'managePatients'
  | 'bookAppointments'
  | 'updateAppointmentStatus'
  | 'viewEMR'
  | 'writePrescriptions'
  | 'createLabOrders'
  | 'updateLabStatus'
  | 'manageAdminData';

export type NexCareRole = 'Admin' | 'Doctor' | 'Receptionist' | 'LabTechnician';

const ROLE_PERMISSIONS: Record<NexCareRole, NexCarePermission[]> = {
  Admin: [
    'viewDashboard', 'managePatients', 'bookAppointments', 'updateAppointmentStatus',
    'viewEMR', 'writePrescriptions', 'createLabOrders',
    'updateLabStatus', 'manageAdminData'
  ],
  Doctor: [
    'viewEMR', 'writePrescriptions', 'createLabOrders', 'updateAppointmentStatus'
  ],
  Receptionist: [
    'managePatients', 'bookAppointments', 'createLabOrders', 'updateAppointmentStatus'
  ],
  LabTechnician: [
    'updateLabStatus'
  ],
};

/** Landing route for each role when first entering NexCare */
export const ROLE_LANDING: Record<NexCareRole, string> = {
  Admin:         '/nexcare/dashboard',
  Doctor:        '/nexcare/appointments',
  Receptionist:  '/nexcare/patients',
  LabTechnician: '/nexcare/lab',
};

@Injectable({ providedIn: 'root' })
export class NexCareRoleService {
  private auth = inject(AuthService);
  private router = inject(Router);

  /** The active (effective) role within NexCare. Admin can override this. */
  activeRole = signal<NexCareRole>(this.resolveInitialRole());

  constructor() {
    effect(() => {
      if (this.auth.userRole()) {
        this.activeRole.set(this.resolveInitialRole());
      }
    }, { allowSignalWrites: true });
  }

  /** Human-readable label of active role */
  activeRoleLabel = computed(() => {
    const labels: Record<NexCareRole, string> = {
      Admin: 'Administrator',
      Doctor: 'Doctor',
      Receptionist: 'Receptionist',
      LabTechnician: 'Lab Technician',
    };
    return labels[this.activeRole()];
  });

  /** Whether the real logged-in user is an Admin */
  isRealAdmin = computed(() => this.auth.hasRole('Admin'));

  /** Check if the current active role has a given permission */
  canDo(permission: NexCarePermission): boolean {
    const role = this.activeRole();
    return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
  }

  /** Admin-only: switch the active role and navigate to the role's landing page */
  setActiveRole(role: NexCareRole) {
    if (!this.isRealAdmin()) return;
    this.activeRole.set(role);
    this.router.navigate([ROLE_LANDING[role]]);
  }

  /** Get landing route for current active role */
  getLandingRoute(): string {
    return ROLE_LANDING[this.activeRole()];
  }

  private resolveInitialRole(): NexCareRole {
    const userRole = this.auth.userRole();
    if (userRole === 'Admin') return 'Admin';
    if (userRole === 'Doctor') return 'Doctor';
    if (userRole === 'Receptionist') return 'Receptionist';
    if (userRole === 'LabTechnician') return 'LabTechnician';
    return 'Receptionist';
  }
}
