import { Component, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="login-layout">
      <!-- Left Side: Cinematic Background -->
      <div class="login-left">
        <div class="login-left__overlay"></div>
        <div class="login-left__content">
          <div class="logo">
            <div class="logo-icon">🏥</div>
            <div class="logo-brand">
              <div class="logo-name">MediSync ERP</div>
              <div class="logo-sub">Unified Healthcare Platform</div>
            </div>
          </div>

          <div class="module-badges">
            <div class="module-badge nexcare">
              <span class="badge-dot"></span>NexCare — HMS
            </div>
            <div class="module-badge pharmcare">
              <span class="badge-dot"></span>PharmCare — Pharmacy
            </div>
            <div class="module-badge mediflow">
              <span class="badge-dot"></span>MediFlow — Inventory
            </div>
          </div>
        </div>
      </div>

      <!-- Right Side: Form -->
      <div class="login-right">
        <button class="btn-toggle-theme" (click)="themeService.toggleTheme()" title="Toggle Theme">
          <mat-icon>{{ themeService.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
        <div class="login-card">
          <h1 class="login-card__title">Sign In</h1>
          <p class="login-card__subtitle">Access your healthcare module</p>

          <form [formGroup]="loginForm" (ngSubmit)="onLoginSubmit()" class="login-form">
              <div class="form-group">
                <label>Email Address</label>
                <div class="input-wrapper" [class.input-wrapper--focus]="emailFocused()">
                  <mat-icon>email</mat-icon>
                  <input
                    type="email"
                    formControlName="email"
                    placeholder="name@medisync.com"
                    (focus)="emailFocused.set(true)"
                    (blur)="emailFocused.set(false)"
                  />
                </div>
              </div>

              <div class="form-group">
                <label>Password</label>
                <div class="input-wrapper" [class.input-wrapper--focus]="passFocused()">
                  <mat-icon>lock</mat-icon>
                  <input
                    [type]="showPass() ? 'text' : 'password'"
                    formControlName="password"
                    placeholder="Enter your password"
                    (focus)="passFocused.set(true)"
                    (blur)="passFocused.set(false)"
                  />
                  <button type="button" (click)="showPass.update(v => !v)" class="btn-toggle">
                    <mat-icon>{{ showPass() ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                </div>
              </div>

              <button type="submit" id="btn-login-submit" class="btn-login" [disabled]="loading() || loginForm.invalid">
                @if (loading()) {
                  <mat-spinner diameter="18" style="margin:auto" />
                } @else {
                  <mat-icon>login</mat-icon>
                  Sign In
              }
            </button>
          </form>

          <p class="login-card__hint">
            Default admin: admin&#64;medisync.com / Admin&#64;123
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-layout {
      display: flex;
      min-height: 100vh;
      background: var(--bg-base);
    }

    .login-left {
      flex: 1.2;
      position: relative;
      background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 4%, var(--bg-card)) 0%, color-mix(in srgb, var(--primary) 8%, var(--bg-base)) 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      border-right: 1px solid var(--border);
      overflow: hidden;
    }

    .login-left::before {
      content: '';
      position: absolute;
      top: -30%;
      left: -20%;
      width: 80%;
      height: 80%;
      background: radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%);
    }

    .login-left::after {
      content: '';
      position: absolute;
      bottom: -20%;
      right: -20%;
      width: 70%;
      height: 70%;
      background: radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%);
    }

    .login-left__overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, color-mix(in srgb, var(--primary) 8%, var(--bg-base)) 0%, transparent 100%);
    }

    .login-left__content {
      position: relative;
      z-index: 1;
      padding: 60px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 48px;
    }

    .logo-icon {
      width: 60px; height: 60px;
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
      font-size: 30px;
      box-shadow: 0 4px 32px rgba(229, 9, 20, 0.5);
    }

    .logo-brand { display: flex; flex-direction: column; gap: 2px; }
    .logo-name { font-size: 36px; font-weight: 800; letter-spacing: -0.04em; color: var(--text-primary); line-height: 1; }
    .logo-sub { font-size: 13px; font-weight: 500; color: var(--text-muted); letter-spacing: 0.04em; text-transform: uppercase; }

    .module-badges {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .module-badge {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 500;
      color: var(--text-secondary);
      padding: 10px 16px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      backdrop-filter: blur(8px);
      max-width: 280px;
      transition: all 0.2s;
    }

    .module-badge:hover {
      background: var(--bg-card-2);
      border-color: var(--border-hover);
    }

    .badge-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .module-badge.nexcare .badge-dot { background: #3b82f6; box-shadow: 0 0 8px rgba(59,130,246,0.6); }
    .module-badge.pharmcare .badge-dot { background: #10b981; box-shadow: 0 0 8px rgba(16,185,129,0.6); }
    .module-badge.mediflow .badge-dot { background: #8b5cf6; box-shadow: 0 0 8px rgba(139,92,246,0.6); }

    .login-right {
      flex: 1;
      max-width: 560px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      background: var(--bg-base);
      position: relative;
    }

    .btn-toggle-theme {
      position: absolute;
      top: 32px;
      right: 40px;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      z-index: 10;
    }

    .btn-toggle-theme:hover {
      background: var(--bg-card-2);
      color: var(--text-primary);
      border-color: var(--border-hover);
      transform: translateY(-1px);
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--bg-card);
      padding: 44px;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.06);
      box-shadow: 0 24px 60px rgba(0,0,0,0.6);
      animation: slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(20px); }
      to { opacity: 1; transform: none; }
    }

    .login-card__title {
      font-size: 28px;
      font-weight: 800;
      color:var(--text-primary);
      margin-bottom: 4px;
      letter-spacing: -0.02em;
    }

    .login-card__subtitle {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 28px;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .input-wrapper, .select-wrapper {
      display: flex;
      align-items: center;
      gap: 10px;
      background:var(--bg-card-2);
      border-radius: 10px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      transition: all 0.2s;
    }

    .input-wrapper mat-icon {
      color: var(--text-muted);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .input-wrapper--focus {
      border-color: #8b5cf6;
      background: rgba(139,92,246,0.06);
      box-shadow: 0 0 0 3px rgba(139,92,246,0.1);
    }

    .input-wrapper input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      color:var(--text-primary);
      font-size: 14px;
    }

    .input-wrapper input::placeholder { color: rgba(255,255,255,0.3); }

    .select-wrapper mat-select { width: 100%; color:var(--text-primary); }

    .btn-toggle { background: none; border: none; color: var(--text-muted); padding: 0; display: flex; cursor: pointer; }
    .btn-toggle:hover { color:var(--text-primary); }

    .btn-login {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color:var(--text-primary);
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      margin-top: 8px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      letter-spacing: 0.02em;
    }

    .btn-login mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .btn-login:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(139,92,246,0.4); }
    .btn-login:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    .toggle-mode {
      margin-top: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .toggle-mode a { color:var(--text-primary); font-weight: 600; text-decoration: none; }
    .toggle-mode a:hover { text-decoration: underline; }

    .login-card__hint {
      margin-top: 20px;
      font-size: 12px;
      color: var(--text-muted);
      text-align: center;
      padding: 10px;
      background: rgba(255,255,255,0.03);
      border-radius: 8px;
      border: 1px solid var(--border);
    }

    @media (max-width: 900px) {
      .login-left { display: none; }
      .login-right { max-width: 100%; padding: 20px; }
      .login-card { padding: 32px; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  themeService = inject(ThemeService);

  isSignUp = signal(false);
  loading = signal(false);
  showPass = signal(false);
  emailFocused = signal(false);
  passFocused = signal(false);

  loginForm: FormGroup = this.fb.group({
    email: ['admin@medisync.com', [Validators.required, Validators.email]],
    password: ['Admin@123', Validators.required]
  });

  registerForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['Doctor', Validators.required]
  });

  onLoginSubmit() {
    if (this.loginForm.invalid) return;
    this.loading.set(true);

    this.auth.login(this.loginForm.value.email, this.loginForm.value.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.auth.navigateAfterLogin();
      },
      error: (err) => {
        this.loading.set(false);
        this.snackBar.open(err.error?.message || 'Login failed. Please check credentials.', 'Close', { duration: 4000 });
      }
    });
  }

  onRegisterSubmit() {
    if (this.registerForm.invalid) return;
    this.loading.set(true);

    this.auth.register(this.registerForm.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.snackBar.open('Account created successfully!', 'OK', { duration: 3000 });
        this.auth.navigateAfterLogin();
      },
      error: (err) => {
        this.loading.set(false);
        this.snackBar.open(err.error?.message || 'Registration failed.', 'Close', { duration: 4000 });
      }
    });
  }
}
