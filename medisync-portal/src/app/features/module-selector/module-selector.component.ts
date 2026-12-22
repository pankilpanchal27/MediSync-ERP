import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

interface ModuleCard {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  emoji: string;
  route: string;
  color: string;
  colorDark: string;
  glowColor: string;
  features: string[];
}

@Component({
  selector: 'app-module-selector',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="selector-layout">
      <!-- Floating Actions -->
      <div class="floating-actions">
        <button class="btn-icon" (click)="themeService.toggleTheme()" title="Toggle Theme">
          <mat-icon>{{ themeService.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
        <button class="btn-icon btn-logout" (click)="auth.logout()" title="Sign Out">
          <mat-icon>logout</mat-icon>
        </button>
      </div>


      <!-- Hero -->
      <div class="selector-hero">
        <div class="selector-hero__badge">
          <mat-icon>admin_panel_settings</mat-icon>
          Administrator Access
        </div>
        <h1 class="selector-hero__title">Select Your Module</h1>
        <p class="selector-hero__subtitle">
          As an administrator, you have full access to all modules. Choose which module you'd like to enter.
        </p>
      </div>

      <!-- Module Cards -->
      <div class="modules-grid">
        @for (module of modules; track module.id) {
          <div
            class="module-card"
            [style.--module-color]="module.color"
            [style.--module-color-dark]="module.colorDark"
            [style.--module-glow]="module.glowColor"
            (click)="enterModule(module.route)"
            [id]="'module-card-' + module.id"
          >
            <div class="module-card__glow"></div>
            <div class="module-card__header">
              <div class="module-card__emoji">{{ module.emoji }}</div>
              <div class="module-card__badge">{{ module.subtitle }}</div>
            </div>
            <div class="module-card__body">
              <h2 class="module-card__name">{{ module.name }}</h2>
              <p class="module-card__desc">{{ module.description }}</p>
              <ul class="module-card__features">
                @for (feature of module.features; track feature) {
                  <li>
                    <mat-icon>check_circle</mat-icon>
                    {{ feature }}
                  </li>
                }
              </ul>
            </div>
            <div class="module-card__footer">
              <button class="module-card__btn" [id]="'btn-enter-' + module.id">
                Enter {{ module.name }}
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Footer -->
      <footer class="selector-footer">
        <span>MediSync ERP &copy; 2026</span>
        <span class="separator">•</span>
        <span>All modules connected to a single secure backend</span>
      </footer>
    </div>
  `,
  styles: [`
    .selector-layout {
      min-height: 100vh;
      background: var(--bg-base);
      display: flex;
      flex-direction: column;
      padding-bottom: 30px;
    }

    /* ── Floating Actions ── */
    .floating-actions {
      position: absolute;
      top: 24px;
      right: 40px;
      display: flex;
      align-items: center;
      gap: 12px;
      z-index: 100;
    }

    .btn-icon {
      width: 36px; height: 36px;
      background: var(--bg-card-2);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-secondary);
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s;
    }

    .btn-icon:hover { border-color: var(--border-hover); color: var(--text-primary); }
    .btn-icon mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .btn-logout:hover { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.3); color: #f87171; }

    /* ── Hero ── */
    .selector-hero {
      text-align: center;
      padding: 50px 40px 30px;
    }

    .selector-hero__badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      background: rgba(139,92,246,0.12);
      border: 1px solid rgba(139,92,246,0.2);
      border-radius: 99px;
      font-size: 12px;
      font-weight: 600;
      color: #a78bfa;
      margin-bottom: 20px;
      letter-spacing: 0.02em;
    }

    .selector-hero__badge mat-icon { font-size: 14px; width: 14px; height: 14px; }

    .selector-hero__title {
      font-size: 42px;
      font-weight: 900;
      letter-spacing: -0.04em;
      margin-bottom: 10px;
      color: var(--text-primary);
    }

    .selector-hero__subtitle {
      font-size: 16px;
      color: var(--text-muted);
      max-width: 520px;
      margin: 0 auto;
      line-height: 1.6;
    }

    /* ── Modules Grid ── */
    .modules-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      padding: 0 40px;
      max-width: 1300px;
      margin: 0 auto;
      width: 100%;
    }

    .module-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .module-card:hover {
      transform: translateY(-6px);
      border-color: var(--module-color);
      box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px var(--module-color);
    }

    .module-card:hover .module-card__glow {
      opacity: 1;
    }

    .module-card__glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 0%, var(--module-glow) 0%, transparent 70%);
      opacity: 0;
      transition: opacity 0.4s;
      pointer-events: none;
    }

    .module-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      position: relative;
    }

    .module-card__emoji {
      font-size: 44px;
      line-height: 1;
      filter: drop-shadow(0 4px 16px rgba(0,0,0,0.4));
    }

    .module-card__badge {
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: color-mix(in srgb, var(--module-color) 15%, transparent);
      color: var(--module-color);
      border: 1px solid color-mix(in srgb, var(--module-color) 30%, transparent);
    }

    .module-card__body {
      flex: 1;
      position: relative;
    }

    .module-card__name {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin-bottom: 6px;
    }

    .module-card__desc {
      font-size: 14px;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 18px;
    }

    .module-card__features {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .module-card__features li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .module-card__features li mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
      color: var(--module-color);
    }

    .module-card__footer {
      position: relative;
    }

    .module-card__btn {
      width: 100%;
      padding: 14px 20px;
      background: color-mix(in srgb, var(--module-color) 15%, transparent);
      border: 1px solid color-mix(in srgb, var(--module-color) 30%, transparent);
      border-radius: 12px;
      color: var(--module-color);
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s;
      letter-spacing: 0.02em;
    }

    .module-card:hover .module-card__btn {
      background: var(--module-color);
      border-color: var(--module-color);
      color:var(--text-primary);
      box-shadow: 0 4px 20px var(--module-glow);
    }

    .module-card__btn mat-icon { font-size: 18px; width: 18px; height: 18px; transition: transform 0.2s; }
    .module-card:hover .module-card__btn mat-icon { transform: translateX(4px); }

    /* ── Footer ── */
    .selector-footer {
      text-align: center;
      padding: 30px 40px 0;
      font-size: 12px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .separator { opacity: 0.4; }

    @media (max-width: 1024px) {
      .modules-grid { grid-template-columns: 1fr 1fr; }
    }

    @media (max-width: 700px) {
      .floating-actions { top: 16px; right: 20px; }
      .modules-grid { grid-template-columns: 1fr; padding: 0 20px; }
      .selector-hero { padding: 40px 20px 30px; }
      .selector-hero__title { font-size: 30px; }
    }
  `]
})
export class ModuleSelectorComponent {
  auth = inject(AuthService);
  themeService = inject(ThemeService);
  private router = inject(Router);

  modules: ModuleCard[] = [
    {
      id: 'nexcare',
      name: 'NexCare',
      subtitle: 'HMS',
      description: 'Complete Hospital Management System for patient care, clinical operations, and medical records.',
      icon: 'local_hospital',
      emoji: '🏥',
      route: '/nexcare',
      color: '#3b82f6',
      colorDark: '#1d4ed8',
      glowColor: 'rgba(59,130,246,0.25)',
      features: [
        'Patient Registration & EMR',
        'Doctor & Department Management',
        'Appointments & Scheduling',
        'Lab Orders & Prescriptions',
        'Staff Management'
      ]
    },
    {
      id: 'pharmcare',
      name: 'PharmCare',
      subtitle: 'Pharmacy',
      description: 'End-to-end pharmacy management with dispensing, billing, stock control and prescription integration.',
      icon: 'medication',
      emoji: '💊',
      route: '/pharmcare',
      color: '#10b981',
      colorDark: '#059669',
      glowColor: 'rgba(16,185,129,0.25)',
      features: [
        'Prescription Dispensing',
        'Sales & Billing',
        'Stock & Batch Tracking',
        'NexCare Prescription Sync'
      ]
    },
    {
      id: 'mediflow',
      name: 'MediFlow',
      subtitle: 'Inventory',
      description: 'Procurement and inventory intelligence — purchase orders, goods receipt, expiry tracking and analytics.',
      icon: 'inventory_2',
      emoji: '📦',
      route: '/mediflow',
      color: '#8b5cf6',
      colorDark: '#7c3aed',
      glowColor: 'rgba(139,92,246,0.25)',
      features: [
        'Purchase Order Management',
        'Goods Receipt & Receiving',
        'Medicine Catalog',
        'Expiry Alerts',
        'Inventory Reports'
      ]
    }
  ];

  enterModule(route: string) {
    this.router.navigate([route]);
  }
}
