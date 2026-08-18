import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe, MatIconModule, MatMenuModule, MatButtonModule, MatTooltipModule],
  template: `
    <div class="layout">
      <!-- Mobile Sidebar Backdrop -->
      @if (sidebarOpen()) {
        <div class="sidebar-backdrop" (click)="sidebarOpen.set(false)"></div>
      }

      <!-- Sidebar -->
      <aside class="layout__sidebar" [class.layout__sidebar--open]="sidebarOpen()">
        <div class="sidebar__logo">
          <div class="sidebar__logo-icon">💊</div>
          <div class="sidebar__logo-text">
            <div class="name">MediSync</div>
            <div class="module">NexCare HMS</div>
          </div>
          <!-- Close button inside sidebar on mobile -->
          <button class="btn-close-sidebar" (click)="sidebarOpen.set(false)">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <nav class="sidebar__nav">
          <div class="sidebar__section-title">Overview</div>
          @for (item of mainNav; track item.route) {
            <a class="sidebar__item"
               [routerLink]="item.route"
               routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>
              {{ item.label }}
            </a>
          }

          <div class="sidebar__section-title" style="margin-top:12px">Clinical</div>
          @for (item of clinicalNav; track item.route) {
            <a class="sidebar__item"
               [routerLink]="item.route"
               routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>
              {{ item.label }}
            </a>
          }

          <div class="sidebar__section-title" style="margin-top:12px">Administration</div>
          @for (item of adminNav; track item.route) {
            <a class="sidebar__item"
               [routerLink]="item.route"
               routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="sidebar__footer">
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0">
            <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700">
              {{ auth.currentUser()?.fullName?.charAt(0) }}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ auth.currentUser()?.fullName }}</div>
              <div style="font-size:11px;color:var(--text-muted)">{{ auth.userRole() }}</div>
            </div>
            <button [matMenuTriggerFor]="userMenu" style="background:none;border:none;padding:4px;border-radius:6px;color:var(--text-muted);cursor:pointer">
              <mat-icon style="font-size:18px">more_vert</mat-icon>
            </button>
          </div>
        </div>

        <mat-menu #userMenu="matMenu">
          <button mat-menu-item (click)="auth.logout()">
            <mat-icon>logout</mat-icon> Sign Out
          </button>
        </mat-menu>
      </aside>

      <!-- Main -->
      <div class="layout__main">
        <!-- Header -->
        <header class="layout__header">
          <button class="btn-toggle-sidebar" (click)="toggleSidebar()">
            <mat-icon>menu</mat-icon>
          </button>
          <div style="flex:1">
            <div style="font-size:13px;color:var(--text-muted)">NexCare Hospital Management System</div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <button mat-icon-button matTooltip="Notifications" style="color:var(--text-secondary)">
              <mat-icon>notifications_none</mat-icon>
            </button>
            <div style="width:1px;height:24px;background:var(--border)"></div>
            <div style="font-size:13px;color:var(--text-secondary)">
              {{ today | date:'EEE, d MMM yyyy' }}
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="layout__content animate-fade-in">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class ShellComponent {
  auth = inject(AuthService);
  today = new Date();
  sidebarOpen = signal(false);

  toggleSidebar() {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  mainNav: NavItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/dashboard' },
    { icon: 'people', label: 'Patients', route: '/patients' },
    { icon: 'calendar_today', label: 'Appointments', route: '/appointments' },
  ];

  clinicalNav: NavItem[] = [
    { icon: 'medical_information', label: 'EMR / Records', route: '/emr' },
    { icon: 'medication', label: 'Prescriptions', route: '/prescriptions' },
    { icon: 'science', label: 'Laboratory', route: '/lab' },
    { icon: 'receipt_long', label: 'Billing', route: '/billing' },
  ];

  adminNav: NavItem[] = [
    { icon: 'local_hospital', label: 'Doctors', route: '/doctors' },
    { icon: 'business', label: 'Departments', route: '/departments' },
    { icon: 'badge', label: 'Staff', route: '/staff' },
  ];
}
