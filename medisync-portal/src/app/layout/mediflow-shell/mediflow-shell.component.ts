import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ChangePasswordDialogComponent } from '../../shared/components/change-password-dialog/change-password-dialog.component';

interface NavItem { icon: string; label: string; route: string; }

@Component({
  selector: 'app-mediflow-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatDialogModule],
  template: `
    <div class="layout mediflow-theme">
      @if (sidebarOpen()) {
        <div class="sidebar-backdrop" (click)="sidebarOpen.set(false)"></div>
      }

      <aside class="layout__sidebar mediflow-sidebar" [class.layout__sidebar--open]="sidebarOpen()">
        <div class="sidebar__logo">
          <div class="sidebar__logo-icon">📦</div>
          <div class="sidebar__logo-text">
            <div class="name">MediFlow</div>
            <div class="module">Inventory Management</div>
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
          <div class="sidebar__section-title" style="margin-top:6px">Overview</div>
          @for (item of overviewNav; track item.route) {
            <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
            </a>
          }
          <div class="sidebar__section-title" style="margin-top:6px">Procurement</div>
          @for (item of procurementNav; track item.route) {
            <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
            </a>
          }
          <div class="sidebar__section-title" style="margin-top:6px">Inventory</div>
          @for (item of inventoryNav; track item.route) {
            <a class="sidebar__item" [routerLink]="item.route" routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>{{ item.icon }}</mat-icon>{{ item.label }}
            </a>
          }
          @if (auth.hasRole('Admin') && isActingAsAdmin()) {
            <div class="sidebar__section-title" style="margin-top:6px">Administration</div>
            <a class="sidebar__item" routerLink="/mediflow/inventory-managers" routerLinkActive="sidebar__item--active"
               (click)="sidebarOpen.set(false)">
              <mat-icon>manage_accounts</mat-icon>Inventory Managers
            </a>
          }
        </nav>

        <div class="sidebar__footer">
          @if (auth.hasRole('Admin')) {
            <div class="role-switcher">
              <div class="role-switcher__label">
                <mat-icon style="font-size:14px;width:14px;height:14px">manage_accounts</mat-icon>
                Acting as
              </div>
              <select class="role-switcher__select" [value]="activeRole()" (change)="onRoleChange($event)">
                <option value="Admin">Administrator</option>
                <option value="InventoryManager">Inventory Manager</option>
              </select>
            </div>
          }
          <div class="sidebar__item user-trigger" (click)="isUserMenuOpen.set(!isUserMenuOpen())">
            <div class="user-avatar">{{ auth.currentUser()?.fullName?.charAt(0) }}</div>
            <div style="flex:1;min-width:0;overflow:hidden">
              <div class="user-name">{{ auth.currentUser()?.fullName }}</div>
              <div class="user-role">{{ activeRole() === 'Admin' ? 'Administrator' : 'Inventory Manager' }}</div>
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
    .mediflow-sidebar { --module-primary: #8b5cf6; }
    .switch-module-btn {
      margin: 8px 12px;
      padding: 8px 12px;
      background: rgba(139,92,246,0.1);
      border: 1px solid rgba(139,92,246,0.2);
      border-radius: 8px;
      color: #8b5cf6;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
      width: calc(100% - 24px);
    }
    .switch-module-btn:hover { background: rgba(139,92,246,0.2); }
    .switch-module-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .mediflow-badge .dot { background: #8b5cf6; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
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
      background: rgba(139,92,246,0.08);
      border: 1px solid rgba(139,92,246,0.2);
      border-radius: 10px;
    }
    .role-switcher__label {
      display: flex; align-items: center; gap: 4px;
      font-size: 10px; font-weight: 700;
      color: #8b5cf6;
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
    .role-switcher__select:focus { border-color: #8b5cf6; }
    .role-switcher__select option { background: var(--bg-card); }
    .module-badge-header {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 4px 12px; border-radius: 99px;
      font-size: 12px; font-weight: 600;
      background: rgba(139,92,246,0.12); color: #8b5cf6;
      border: 1px solid rgba(139,92,246,0.2);
    }
    .module-badge-header .dot { width: 6px; height: 6px; border-radius: 50%; animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
  `]
})
export class MediFlowShellComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  themeService = inject(ThemeService);
  private dialog = inject(MatDialog);
  sidebarOpen = signal(false);
  isUserMenuOpen = signal(false);
  private router = inject(Router);

  ngOnInit() {
    document.body.classList.add('mediflow-theme');
  }

  ngOnDestroy() {
    document.body.classList.remove('mediflow-theme');
  }

  activeRole = signal<'Admin' | 'InventoryManager'>(this.auth.hasRole('Admin') ? 'Admin' : 'InventoryManager');
  isActingAsAdmin = computed(() => this.activeRole() === 'Admin');

  onRoleChange(event: Event) {
    const role = (event.target as HTMLSelectElement).value as 'Admin' | 'InventoryManager';
    this.activeRole.set(role);
  }

  switchModule() { this.router.navigate(['/select-module']); }

  openChangePassword() {
    this.isUserMenuOpen.set(false);
    this.dialog.open(ChangePasswordDialogComponent, {
      width: '90%', maxWidth: '480px',
      data: { targetEmail: null }
    });
  }

  overviewNav: NavItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/mediflow/dashboard' },
    { icon: 'medication', label: 'Medicines', route: '/mediflow/medicines' },
    { icon: 'warning_amber', label: 'Expiry Alerts', route: '/mediflow/expiry-alerts' },
  ];
  procurementNav: NavItem[] = [
    { icon: 'shopping_cart', label: 'Purchase Orders', route: '/mediflow/purchase-orders' },
    { icon: 'local_shipping', label: 'Goods Receipt', route: '/mediflow/goods-receipt' },
    { icon: 'people', label: 'Suppliers', route: '/mediflow/suppliers' },
  ];
  inventoryNav: NavItem[] = [
    { icon: 'inventory_2', label: 'Stock Batches', route: '/mediflow/stock' },
    { icon: 'assessment', label: 'Reports', route: '/mediflow/reports' },
  ];
}
