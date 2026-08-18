import { Component, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatInputModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="login-bg">
      <!-- Animated background -->
      <div class="login-bg__orb login-bg__orb--1"></div>
      <div class="login-bg__orb login-bg__orb--2"></div>
      <div class="login-bg__orb login-bg__orb--3"></div>

      <div class="login-card">
        <!-- Logo -->
        <div class="login-card__logo">
          <div class="login-card__logo-icon">💊</div>
          <div>
            <h1 class="login-card__title">MediSync ERP</h1>
            <p class="login-card__subtitle">NexCare Hospital Management System</p>
          </div>
        </div>

        <p class="login-card__welcome">Welcome back! Please sign in to continue.</p>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-card__form">
          <div class="login-field">
            <label>Email Address</label>
            <div class="login-input-wrap" [class.login-input-wrap--focus]="emailFocused()">
              <mat-icon>email</mat-icon>
              <input
                type="email"
                formControlName="email"
                placeholder="admin@medisync.com"
                (focus)="emailFocused.set(true)"
                (blur)="emailFocused.set(false)"
              />
            </div>
          </div>

          <div class="login-field">
            <label>Password</label>
            <div class="login-input-wrap" [class.login-input-wrap--focus]="passFocused()">
              <mat-icon>lock</mat-icon>
              <input
                [type]="showPass() ? 'text' : 'password'"
                formControlName="password"
                placeholder="••••••••"
                (focus)="passFocused.set(true)"
                (blur)="passFocused.set(false)"
              />
              <button type="button" (click)="showPass.update(v => !v)" class="login-input-wrap__toggle">
                <mat-icon>{{ showPass() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
          </div>

          <button type="submit" class="login-btn" [disabled]="loading() || loginForm.invalid">
            @if (loading()) {
              <mat-spinner diameter="18" />
              Signing in...
            } @else {
              <mat-icon>login</mat-icon>
              Sign In
            }
          </button>
        </form>

        <p class="login-card__hint">
          Default: admin&#64;medisync.com / Admin&#64;123
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-bg {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: var(--bg-base); position: relative; overflow: hidden;
    }

    .login-bg__orb {
      position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.12; pointer-events: none;
      animation: floatOrb 8s ease-in-out infinite;
    }
    .login-bg__orb--1 { width: 500px; height: 500px; background: var(--primary); top: -150px; right: -100px; }
    .login-bg__orb--2 { width: 400px; height: 400px; background: var(--secondary); bottom: -100px; left: -80px; animation-delay: -3s; }
    .login-bg__orb--3 { width: 300px; height: 300px; background: var(--accent); top: 50%; left: 50%; animation-delay: -5s; }

    @keyframes floatOrb { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(20px,-20px) scale(1.05); } }

    .login-card {
      width: 100%; max-width: 420px; margin: 24px;
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-xl); padding: 40px;
      box-shadow: var(--shadow-lg), var(--shadow-glow);
      backdrop-filter: blur(20px);
      position: relative; z-index: 1;
      animation: fadeIn 0.5s ease;
    }

    .login-card__logo {
      display: flex; align-items: center; gap: 14px; margin-bottom: 28px;
    }
    .login-card__logo-icon {
      width: 52px; height: 52px; border-radius: 14px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex; align-items: center; justify-content: center; font-size: 26px;
      box-shadow: 0 4px 20px rgba(99,102,241,0.4);
    }
    .login-card__title { font-size: 22px; font-weight: 800; letter-spacing: -0.03em; margin: 0; }
    .login-card__subtitle { font-size: 12px; color: var(--text-muted); margin: 2px 0 0; }
    .login-card__welcome { color: var(--text-secondary); font-size: 13px; margin-bottom: 24px; }

    .login-card__form { display: flex; flex-direction: column; gap: 16px; }

    .login-field label { font-size: 12px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 6px; }

    .login-input-wrap {
      display: flex; align-items: center; gap: 10px;
      background: var(--bg-card-2); border: 1px solid var(--border);
      border-radius: var(--radius-sm); padding: 11px 14px;
      transition: border-color 0.2s, box-shadow 0.2s;

      mat-icon { color: var(--text-muted); font-size: 18px; flex-shrink: 0; }
      input { flex: 1; background: none; border: none; outline: none; color: var(--text-primary); font-size: 14px; }
      input::placeholder { color: var(--text-muted); }

      &--focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(99,102,241,0.12); }
    }

    .login-input-wrap__toggle {
      background: none; border: none; color: var(--text-muted); padding: 0;
      display: flex; cursor: pointer; mat-icon { font-size: 18px; }
      &:hover { color: var(--text-primary); }
    }

    .login-btn {
      width: 100%; padding: 13px; border-radius: var(--radius-sm);
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #fff; font-size: 14px; font-weight: 700;
      border: none; cursor: pointer; margin-top: 8px;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      transition: all 0.2s; letter-spacing: 0.01em;
      box-shadow: 0 4px 16px rgba(99,102,241,0.35);

      &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(99,102,241,0.45); }
      &:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
    }

    .login-card__hint {
      margin-top: 20px; text-align: center; font-size: 11px;
      color: var(--text-muted); background: var(--bg-card-2);
      padding: 8px 14px; border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  loginForm: FormGroup = this.fb.group({
    email: ['admin@medisync.com', [Validators.required, Validators.email]],
    password: ['Admin@123', Validators.required]
  });

  loading = signal(false);
  showPass = signal(false);
  emailFocused = signal(false);
  passFocused = signal(false);

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.loading.set(true);

    this.auth.login(this.loginForm.value.email, this.loginForm.value.password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        this.snackBar.open(err.error?.message || 'Login failed. Please check credentials.', 'Close', { duration: 4000 });
      }
    });
  }
}
