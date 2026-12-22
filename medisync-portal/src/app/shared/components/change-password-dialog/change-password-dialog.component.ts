import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NexCareApiService } from '../../../core/services/nexcare-api.service';

export interface ChangePasswordDialogData {
  /** If set, this is an admin reset for another user. If null, the user changes their own. */
  targetUserId: string | null;
  targetName?: string;
}

@Component({
  selector: 'app-change-password-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="cp-container">
      <div class="cp-header">
        <div class="cp-icon"><mat-icon>lock_reset</mat-icon></div>
        <div>
          <h2 class="cp-title">{{ data.targetUserId ? 'Reset Password' : 'Change Password' }}</h2>
          <p class="cp-subtitle">
            @if (data.targetUserId) { Setting new password for <strong>{{ data.targetName }}</strong> }
            @else { Update your account password }
          </p>
        </div>
      </div>

      <div class="cp-body">
        @if (!data.targetUserId) {
          <div class="field-group">
            <label class="field-label">Current Password</label>
            <div class="input-wrapper">
              <mat-icon class="input-icon">lock</mat-icon>
              <input class="field-input" [type]="showCurrent() ? 'text' : 'password'" placeholder="Enter current password" [(ngModel)]="currentPassword" />
              <button class="toggle-btn" type="button" (click)="showCurrent.set(!showCurrent())">
                <mat-icon>{{ showCurrent() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
          </div>
        }

        <div class="field-group">
          <label class="field-label">New Password</label>
          <div class="input-wrapper">
            <mat-icon class="input-icon">lock_open</mat-icon>
            <input class="field-input" [type]="showNew() ? 'text' : 'password'" placeholder="Enter new password" [(ngModel)]="newPassword" (input)="checkStrength()" />
            <button class="toggle-btn" type="button" (click)="showNew.set(!showNew())">
              <mat-icon>{{ showNew() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
          </div>
          @if (newPassword) {
            <div class="strength-bar"><div class="strength-fill" [style.width]="strength() + '%'" [class]="strengthClass()"></div></div>
            <div class="strength-label" [class]="strengthClass()">{{ strengthLabel() }}</div>
          }
        </div>

        <div class="field-group">
          <label class="field-label">Confirm New Password</label>
          <div class="input-wrapper">
            <mat-icon class="input-icon">check_circle</mat-icon>
            <input class="field-input" [type]="showConfirm() ? 'text' : 'password'" placeholder="Confirm new password" [(ngModel)]="confirmPassword" />
            <button class="toggle-btn" type="button" (click)="showConfirm.set(!showConfirm())">
              <mat-icon>{{ showConfirm() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
          </div>
          @if (confirmPassword && confirmPassword !== newPassword) {
            <div class="field-error">Passwords do not match</div>
          }
        </div>

        @if (errorMsg()) {
          <div class="error-banner"><mat-icon>error_outline</mat-icon> {{ errorMsg() }}</div>
        }
      </div>

      <div class="cp-footer">
        <button class="btn btn--secondary" (click)="dialogRef.close(false)" [disabled]="loading()">Cancel</button>
        <button class="btn btn--primary" (click)="submit()" [disabled]="!isValid() || loading()">
          @if (loading()) { <mat-spinner diameter="18" /> } @else { <mat-icon>lock_reset</mat-icon> }
          {{ data.targetUserId ? 'Reset Password' : 'Change Password' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .cp-container { background: var(--bg-card); border-radius: 20px; overflow: hidden; min-width: 420px; }
    .cp-header { display: flex; align-items: center; gap: 16px; padding: 28px 28px 0; }
    .cp-icon { width: 52px; height: 52px; border-radius: 14px; background: linear-gradient(135deg, var(--primary), var(--primary-dark, var(--primary))); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .cp-icon mat-icon { color: #fff; font-size: 26px; width: 26px; height: 26px; }
    .cp-title { font-size: 18px; font-weight: 700; color: var(--text-main); margin: 0 0 4px; }
    .cp-subtitle { font-size: 13px; color: var(--text-muted); margin: 0; }
    .cp-body { padding: 24px 28px; display: flex; flex-direction: column; gap: 18px; }
    .field-group { display: flex; flex-direction: column; gap: 6px; }
    .field-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
    .input-wrapper { display: flex; align-items: center; gap: 10px; background: var(--bg-surface); border: 1.5px solid var(--border); border-radius: 10px; padding: 0 12px; transition: border-color 0.2s; }
    .input-wrapper:focus-within { border-color: var(--primary); }
    .input-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); flex-shrink: 0; }
    .field-input { flex: 1; border: none; background: transparent; padding: 11px 0; font-size: 14px; color: var(--text-main); outline: none; font-family: 'Inter', sans-serif; }
    .toggle-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 0; display: flex; align-items: center; transition: color 0.2s; }
    .toggle-btn:hover { color: var(--primary); }
    .toggle-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .strength-bar { height: 4px; background: var(--border); border-radius: 2px; overflow: hidden; margin-top: 6px; }
    .strength-fill { height: 100%; border-radius: 2px; transition: width 0.3s, background 0.3s; }
    .strength-fill.weak { background: var(--danger); }
    .strength-fill.fair { background: #f59e0b; }
    .strength-fill.good { background: #3b82f6; }
    .strength-fill.strong { background: var(--success); }
    .strength-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .strength-label.weak { color: var(--danger); }
    .strength-label.fair { color: #f59e0b; }
    .strength-label.good { color: #3b82f6; }
    .strength-label.strong { color: var(--success); }
    .field-error { font-size: 12px; color: var(--danger); }
    .error-banner { display: flex; align-items: center; gap: 8px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); border-radius: 10px; padding: 12px 14px; font-size: 13px; color: var(--danger); }
    .error-banner mat-icon { font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; }
    .cp-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 0 28px 28px; }
    .btn { display: flex; align-items: center; gap: 6px; padding: 10px 20px; border-radius: 10px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; font-family: 'Inter', sans-serif; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn--primary { background: linear-gradient(135deg, var(--primary), var(--primary-dark, var(--primary))); color: #fff; }
    .btn--primary:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    .btn--secondary { background: var(--bg-surface); color: var(--text-main); border: 1.5px solid var(--border); }
    .btn--secondary:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
  `]
})
export class ChangePasswordDialogComponent {
  dialogRef = inject(MatDialogRef<ChangePasswordDialogComponent>);
  private api = inject(NexCareApiService);
  private snackBar = inject(MatSnackBar);
  data: ChangePasswordDialogData = inject(MAT_DIALOG_DATA);

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  loading = signal(false);
  errorMsg = signal('');
  showCurrent = signal(false);
  showNew = signal(false);
  showConfirm = signal(false);
  strength = signal(0);
  strengthClass = signal('weak');
  strengthLabel = signal('Weak');

  checkStrength() {
    const p = this.newPassword;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const map: Record<number, { pct: number; cls: string; lbl: string }> = {
      0: { pct: 15, cls: 'weak', lbl: 'Weak' },
      1: { pct: 30, cls: 'weak', lbl: 'Weak' },
      2: { pct: 55, cls: 'fair', lbl: 'Fair' },
      3: { pct: 78, cls: 'good', lbl: 'Good' },
      4: { pct: 100, cls: 'strong', lbl: 'Strong' },
    };
    const r = map[score];
    this.strength.set(r.pct);
    this.strengthClass.set(r.cls);
    this.strengthLabel.set(r.lbl);
  }

  isValid(): boolean {
    if (!this.newPassword || this.newPassword !== this.confirmPassword) return false;
    if (!this.data.targetUserId && !this.currentPassword) return false;
    return true;
  }

  submit() {
    if (!this.isValid()) return;
    this.loading.set(true);
    this.errorMsg.set('');
    const call = this.data.targetUserId
      ? this.api.resetUserPassword(this.data.targetUserId, this.newPassword)
      : this.api.changeOwnPassword(this.currentPassword, this.newPassword);
    call.subscribe({
      next: (res) => {
        this.loading.set(false);
        this.snackBar.open(res.message || 'Password updated!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message || err?.error?.errors?.[0] || 'Something went wrong.';
        this.errorMsg.set(msg);
      }
    });
  }
}
