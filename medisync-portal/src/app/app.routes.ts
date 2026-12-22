import { Routes } from '@angular/router';
import { authGuard, adminGuard, moduleGuard } from './core/guards/auth.guard';
import { nexcareRoleGuard } from './core/guards/nexcare-role.guard';

export const routes: Routes = [
  // ── Public ─────────────────────────────────────────────────────
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },

  // ── Admin Module Selector ───────────────────────────────────────
  {
    path: 'select-module',
    loadComponent: () => import('./features/module-selector/module-selector.component').then(m => m.ModuleSelectorComponent),
    canActivate: [adminGuard]
  },

  // ── NexCare Module ──────────────────────────────────────────────
  {
    path: 'nexcare',
    loadComponent: () => import('./layout/nexcare-shell/nexcare-shell.component').then(m => m.NexCareShellComponent),
    canActivate: [authGuard, moduleGuard('nexcare')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/nexcare/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [nexcareRoleGuard('viewDashboard')]
      },
      {
        path: 'patients',
        loadComponent: () => import('./features/nexcare/patients/patient-list/patient-list.component').then(m => m.PatientListComponent)
      },
      {
        path: 'patients/:id',
        loadComponent: () => import('./features/nexcare/patients/patient-detail/patient-detail.component').then(m => m.PatientDetailComponent)
      },
      {
        path: 'doctors',
        loadComponent: () => import('./features/nexcare/doctors/doctor-list/doctor-list.component').then(m => m.DoctorListComponent),
        canActivate: [nexcareRoleGuard('manageAdminData')]
      },
      {
        path: 'departments',
        loadComponent: () => import('./features/nexcare/departments/department-list/department-list.component').then(m => m.DepartmentListComponent),
        canActivate: [nexcareRoleGuard('manageAdminData')]
      },
      {
        path: 'appointments',
        loadComponent: () => import('./features/nexcare/appointments/appointment-list/appointment-list.component').then(m => m.AppointmentListComponent)
      },
      {
        path: 'emr',
        loadComponent: () => import('./features/nexcare/emr/emr-list/emr-list.component').then(m => m.EmrListComponent),
        canActivate: [nexcareRoleGuard('viewEMR')]
      },
      {
        path: 'prescriptions',
        loadComponent: () => import('./features/nexcare/prescriptions/prescription-list/prescription-list.component').then(m => m.PrescriptionListComponent),
        canActivate: [nexcareRoleGuard('writePrescriptions')]
      },
      {
        path: 'lab',
        loadComponent: () => import('./features/nexcare/lab/lab-list/lab-list.component').then(m => m.LabListComponent)
      },
      {
        path: 'radiology',
        loadComponent: () => import('./features/nexcare/radiology/radiology-list/radiology-list.component').then(m => m.RadiologyListComponent)
      },
      {
        path: 'staff',
        loadComponent: () => import('./features/nexcare/staff/staff-list/staff-list.component').then(m => m.StaffListComponent),
        canActivate: [nexcareRoleGuard('manageAdminData')]
      },
    ]
  },

  // ── PharmCare Module ────────────────────────────────────────────
  {
    path: 'pharmcare',
    loadComponent: () => import('./layout/pharmcare-shell/pharmcare-shell.component').then(m => m.PharmCareShellComponent),
    canActivate: [authGuard, moduleGuard('pharmcare')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/pharmcare/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'dispense', loadComponent: () => import('./features/pharmcare/dispense/dispense.component').then(m => m.DispenseComponent) },
      { path: 'emr-dispense', loadComponent: () => import('./features/pharmcare/dispense/prescription-dispense.component').then(m => m.PrescriptionDispenseComponent) },
      { path: 'sales', loadComponent: () => import('./features/pharmcare/sales/sales-history.component').then(m => m.SalesHistoryComponent) },
      { path: 'stock-ledger', loadComponent: () => import('./features/pharmcare/stock-ledger/stock-ledger.component').then(m => m.StockLedgerComponent) },
      {
        path: 'store-managers',
        loadComponent: () => import('./features/pharmcare/store-managers/store-managers.component').then(m => m.StoreManagersComponent),
        canActivate: [adminGuard]
      }
    ]
  },

  // ── MediFlow Module ─────────────────────────────────────────────
  {
    path: 'mediflow',
    loadComponent: () => import('./layout/mediflow-shell/mediflow-shell.component').then(m => m.MediFlowShellComponent),
    canActivate: [authGuard, moduleGuard('mediflow')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/mediflow/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'purchase-orders', loadComponent: () => import('./features/mediflow/purchase-orders/purchase-orders.component').then(m => m.PurchaseOrdersComponent) },
      { path: 'goods-receipt', loadComponent: () => import('./features/mediflow/goods-receipt/goods-receipt.component').then(m => m.GoodsReceiptComponent) },
      { path: 'medicines', loadComponent: () => import('./features/mediflow/medicines/medicine-catalog/medicine-catalog.component').then(m => m.MedicineCatalogComponent) },
      { path: 'stock', loadComponent: () => import('./features/mediflow/stock/stock-batches.component').then(m => m.StockBatchesComponent) },
      { path: 'suppliers', loadComponent: () => import('./features/mediflow/suppliers/suppliers.component').then(m => m.SuppliersComponent) },
      { path: 'expiry-alerts', loadComponent: () => import('./features/mediflow/expiry-alerts/expiry-alerts.component').then(m => m.ExpiryAlertsComponent) },
      { path: 'reports', loadComponent: () => import('./features/mediflow/reports/reports.component').then(m => m.ReportsComponent) },
      {
        path: 'inventory-managers',
        loadComponent: () => import('./features/mediflow/inventory-managers/inventory-managers.component').then(m => m.InventoryManagersComponent),
        canActivate: [adminGuard]
      },
    ]
  },

  // ── Catch All / Root ────────────────────────────────────────────
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
