import { Component, inject, signal, computed, OnInit, OnDestroy, effect } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { NexCareRoleService, NexCareRole, NexCarePermission } from '../../core/services/nexcare-role.service';
import { ChangePasswordDialogComponent } from '../../shared/components/change-password-dialog/change-password-dialog.component';
import { NexCareApiService } from '../../core/services/nexcare-api.service';

interface NavItem { icon: string; label: string; route: string; permission?: NexCarePermission | 'lab-special'; }

@Component({
  selector: 'app-nexcare-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatDialogModule],
  template: `
    <div class="layout nexcare-theme">
      @if (sidebarOpen()) {
        <div class="sidebar-backdrop" (click)="sidebarOpen.set(false)"></div>
      }

      <aside class="layout__sidebar nexcare-sidebar" [class.layout__sidebar--open]="sidebarOpen()">
        <div class="sidebar__logo">
          <div class="sidebar__logo-icon">🏥</div>
          <div class="sidebar__logo-text">
            <div class="name">NexCare</div>
            <div class="module">Hospital Management</div>
          </div>
          <button class="btn-close-sidebar" (click)="sidebarOpen.set(false)">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        @if (auth.hasRole('Admin')) {
          <button class="switch-module-btn" (click)="switchModule()">
            <mat-icon>apps</mat-icon>
            Switch Module
          </button>
        }

        <nav class="sidebar__nav">
          @if (visibleMainNav().length > 0) {
            <div class="sidebar__section-title">Overview</div>
            @for (item of visibleMainNav(); track item.route) {
              <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
                 (click)="sidebarOpen.set(false)">
                <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
              </a>
            }
          }
          @if (visibleClinicalNav().length > 0) {
            <div class="sidebar__section-title" style="margin-top:12px">Clinical</div>
            @for (item of visibleClinicalNav(); track item.route) {
              <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
                 (click)="sidebarOpen.set(false)">
                <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
              </a>
            }
          }
          @if (visibleAdminNav().length > 0) {
            <div class="sidebar__section-title" style="margin-top:12px">Administration</div>
            @for (item of visibleAdminNav(); track item.route) {
              <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
                 (click)="sidebarOpen.set(false)">
                <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
              </a>
            }
          }
        </nav>

        <div class="sidebar__footer">
          @if (auth.hasRole('Admin')) {
            <div class="role-switcher">
              <div class="role-switcher__label">
                <mat-icon style="font-size:14px;width:14px;height:14px">manage_accounts</mat-icon>
                Acting as
              </div>
              <select class="role-switcher__select" [value]="roleService.activeRole()" (change)="onRoleChange($event)">
                <option value="Admin">Administrator</option>
                <option value="Doctor">Doctor</option>
                <option value="Receptionist">Receptionist</option>
                <option value="LabTechnician">Lab Technician</option>
              </select>
            </div>
          }

          <div class="sidebar__item user-trigger" (click)="isUserMenuOpen.set(!isUserMenuOpen())">
            <div class="user-avatar">{{ auth.currentUser()?.fullName?.charAt(0) }}</div>
            <div style="flex:1;min-width:0;overflow:hidden">
              <div class="user-name">{{ auth.currentUser()?.fullName }}</div>
              <div class="user-role">{{ roleService.activeRoleLabel() }}</div>
            </div>
            <mat-icon class="chevron" [style.transform]="isUserMenuOpen() ? 'rotate(0)' : 'rotate(180deg)'">expand_more</mat-icon>
          </div>
          <div class="user-menu" [style.max-height]="isUserMenuOpen() ? '160px' : '0'" [style.opacity]="isUserMenuOpen() ? '1' : '0'">
            <button class="sidebar__item menu-btn" (click)="themeService.toggleTheme()">
              <mat-icon>{{ themeService.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>Toggle Theme
            </button>
            <button class="sidebar__item menu-btn" (click)="openChangePassword()">
              <mat-icon>lock_reset</mat-icon>Change Password
            </button>
            <button class="sidebar__item menu-btn danger" (click)="auth.logout()">
              <mat-icon>logout</mat-icon>Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div class="layout__main">
        <main class="layout__content animate-fade-in">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .nexcare-sidebar { --module-primary: #3b82f6; --module-glow: rgba(59,130,246,0.2); }
    .switch-module-btn {
      margin: 8px 12px;
      padding: 8px 12px;
      background: rgba(59,130,246,0.1);
      border: 1px solid rgba(59,130,246,0.2);
      border-radius: 8px;
      color: #3b82f6;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
      width: calc(100% - 24px);
    }
    .switch-module-btn:hover { background: rgba(59,130,246,0.2); }
    .switch-module-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 700; color: #fff; flex-shrink: 0;
    }
    .user-trigger { cursor: pointer; padding: 12px; margin: 0; }
    .user-name { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-main); }
    .user-role { font-size: 11px; color: var(--text-muted); }
    .chevron { font-size: 20px; width: 20px; height: 20px; transition: transform 0.3s ease; flex-shrink: 0; }
    .user-menu { overflow: hidden; transition: max-height 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease; }
    .menu-btn { background: none; border: none; width: 100%; cursor: pointer; font-family: 'Inter'; font-size: 14px; margin: 0; color: var(--text-main); }
    .menu-btn.danger { color: var(--danger); }
    .role-switcher {
      margin: 0 12px 8px;
      padding: 10px 12px;
      background: rgba(59,130,246,0.08);
      border: 1px solid rgba(59,130,246,0.2);
      border-radius: 10px;
    }
    .role-switcher__label {
      display: flex; align-items: center; gap: 4px;
      font-size: 10px; font-weight: 700;
      color: #3b82f6;
      text-transform: uppercase; letter-spacing: 0.06em;
      margin-bottom: 6px;
    }
    .role-switcher__select {
      width: 100%;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 6px;
      color: var(--text-primary);
      font-size: 13px;
      font-weight: 600;
      padding: 6px 8px;
      cursor: pointer;
      outline: none;
      font-family: 'Inter', sans-serif;
      transition: border-color 0.2s;
    }
    .role-switcher__select:focus { border-color: #3b82f6; }
    .role-switcher__select option { background: var(--bg-card); }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
  `]
})
export class NexCareShellComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  themeService = inject(ThemeService);
  roleService = inject(NexCareRoleService);
  private api = inject(NexCareApiService);
  private dialog = inject(MatDialog);
  sidebarOpen = signal(false);
  isUserMenuOpen = signal(false);
  isRadiologyDoctor = signal(false);
  private router = inject(Router);

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (user) {
        this.api.getDoctorByUserId(user.id).subscribe({
          next: (res: any) => {
            if (res.data && res.data.departmentName === 'Radiology') {
              this.isRadiologyDoctor.set(true);
            }
          },
          error: () => {}
        });
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    document.body.classList.add('nexcare-theme');
  }

  ngOnDestroy() {
    document.body.classList.remove('nexcare-theme');
  }

  switchModule() { this.router.navigate(['/select-module']); }

  openChangePassword() {
    this.isUserMenuOpen.set(false);
    this.dialog.open(ChangePasswordDialogComponent, {
      width: '90%', maxWidth: '480px',
      data: { targetEmail: null }
    });
  }

  onRoleChange(event: Event) {
    const role = (event.target as HTMLSelectElement).value as NexCareRole;
    this.roleService.setActiveRole(role);
  }

  private allMainNav: NavItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/nexcare/dashboard', permission: 'viewDashboard' },
    { icon: 'people', label: 'Patients', route: '/nexcare/patients', permission: 'managePatients' },
    { icon: 'calendar_today', label: 'Appointments', route: '/nexcare/appointments', permission: 'bookAppointments' },
  ];
  private allClinicalNav: NavItem[] = [
    { icon: 'medical_information', label: 'EMR / Records', route: '/nexcare/emr', permission: 'viewEMR' },
    { icon: 'medication', label: 'Prescriptions', route: '/nexcare/prescriptions', permission: 'writePrescriptions' },
    { icon: 'science', label: 'Lab', route: '/nexcare/lab', permission: 'lab-special' },
    { icon: 'medical_services', label: 'Radiology', route: '/nexcare/radiology', permission: 'lab-special' },
  ];
  private allAdminNav: NavItem[] = [
    { icon: 'local_hospital', label: 'Doctors', route: '/nexcare/doctors', permission: 'manageAdminData' },
    { icon: 'business', label: 'Departments', route: '/nexcare/departments', permission: 'manageAdminData' },
    { icon: 'badge', label: 'Staff', route: '/nexcare/staff', permission: 'manageAdminData' },
  ];

  visibleMainNav = computed(() => {
    const nav = this.allMainNav.filter(item => {
      if (item.route === '/nexcare/appointments') {
        return this.roleService.canDo('bookAppointments') || this.roleService.canDo('updateAppointmentStatus');
      }
      return !item.permission || this.roleService.canDo(item.permission as NexCarePermission);
    });

    return nav;
  });

  visibleClinicalNav = computed(() =>
    this.allClinicalNav.filter(item => {
      if (item.permission === 'lab-special') {
        if (item.route === '/nexcare/radiology' && (this.roleService.activeRole() === 'LabTechnician' || this.isRadiologyDoctor())) {
          return false;
        }
        if (this.roleService.activeRole() === 'Admin' || this.roleService.activeRole() === 'Receptionist') return true;
        return this.roleService.canDo('createLabOrders') || this.roleService.canDo('updateLabStatus');
      }
      return !item.permission || this.roleService.canDo(item.permission as NexCarePermission);
    })
  );

  visibleAdminNav = computed(() =>
    this.allAdminNav.filter(item =>
      !item.permission || this.roleService.canDo(item.permission as NexCarePermission)
    )
  );
}
