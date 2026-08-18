import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'patients',
        loadComponent: () => import('./features/patients/patient-list/patient-list.component').then(m => m.PatientListComponent)
      },
      {
        path: 'patients/:id',
        loadComponent: () => import('./features/patients/patient-detail/patient-detail.component').then(m => m.PatientDetailComponent)
      },
      {
        path: 'doctors',
        loadComponent: () => import('./features/doctors/doctor-list/doctor-list.component').then(m => m.DoctorListComponent)
      },
      {
        path: 'departments',
        loadComponent: () => import('./features/departments/department-list/department-list.component').then(m => m.DepartmentListComponent)
      },
      {
        path: 'appointments',
        loadComponent: () => import('./features/appointments/appointment-list/appointment-list.component').then(m => m.AppointmentListComponent)
      },
      {
        path: 'emr',
        loadComponent: () => import('./features/emr/emr-list/emr-list.component').then(m => m.EmrListComponent)
      },
      {
        path: 'prescriptions',
        loadComponent: () => import('./features/prescriptions/prescription-list/prescription-list.component').then(m => m.PrescriptionListComponent)
      },
      {
        path: 'billing',
        loadComponent: () => import('./features/billing/billing-list/billing-list.component').then(m => m.BillingListComponent)
      },
      {
        path: 'lab',
        loadComponent: () => import('./features/lab/lab-list/lab-list.component').then(m => m.LabListComponent)
      },
      {
        path: 'staff',
        loadComponent: () => import('./features/staff/staff-list/staff-list.component').then(m => m.StaffListComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
