import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  profilePicture?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  expiry: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Role → Module mapping
export type AppModule = 'nexcare' | 'pharmcare' | 'mediflow';

export const ROLE_MODULE_MAP: Record<string, AppModule> = {
  Doctor: 'nexcare',
  Nurse: 'nexcare',
  Receptionist: 'nexcare',
  LabTechnician: 'nexcare',
  Pharmacist: 'pharmcare',
  Staff: 'mediflow',
};

export const NEXCARE_ROLES = ['Admin', 'Doctor', 'Nurse', 'Receptionist', 'LabTechnician'];
export const PHARMCARE_ROLES = ['Admin', 'Pharmacist'];
export const MEDIFLOW_ROLES = ['Admin', 'Staff'];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = 'medisync_token';
  private readonly REFRESH_KEY = 'medisync_refresh';
  private readonly USER_KEY = 'medisync_user';

  currentUser = signal<User | null>(this.loadUser());
  isAuthenticated = computed(() => !!this.currentUser());
  userRole = computed(() => this.currentUser()?.role ?? '');

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.API}/login`, { email, password }).pipe(
      tap(res => {
        if (res.success) this.saveSession(res.data);
      })
    );
  }

  register(data: { fullName: string; email: string; password: string; role: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.API}/register`, data).pipe(
      tap(res => {
        if (res.success) this.saveSession(res.data);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem(this.REFRESH_KEY);
    return this.http.post<ApiResponse<any>>(`${this.API}/refresh-token`, { refreshToken }).pipe(
      tap(res => {
        if (res.success) {
          localStorage.setItem(this.TOKEN_KEY, res.data.token);
          localStorage.setItem(this.REFRESH_KEY, res.data.refreshToken);
        }
      })
    );
  }

  /** Returns the module this user should default to, or null if Admin (show selector). */
  getDefaultModule(): AppModule | null {
    const role = this.userRole();
    if (role === 'Admin') return null;
    return ROLE_MODULE_MAP[role] ?? 'nexcare';
  }

  /** Navigate user to correct landing after login */
  navigateAfterLogin() {
    const module = this.getDefaultModule();
    if (module === null) {
      this.router.navigate(['/select-module']);
    } else {
      this.router.navigate([`/${module}`]);
    }
  }

  hasRole(...roles: string[]): boolean {
    return roles.includes(this.userRole());
  }

  canAccessModule(module: AppModule): boolean {
    const role = this.userRole();
    if (role === 'Admin') return true;
    if (module === 'nexcare') return NEXCARE_ROLES.includes(role);
    if (module === 'pharmcare') return PHARMCARE_ROLES.includes(role);
    if (module === 'mediflow') return MEDIFLOW_ROLES.includes(role);
    return false;
  }

  private saveSession(auth: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, auth.token);
    localStorage.setItem(this.REFRESH_KEY, auth.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(auth.user));
    this.currentUser.set(auth.user);
  }

  private loadUser(): User | null {
    const stored = localStorage.getItem(this.USER_KEY);
    return stored ? JSON.parse(stored) : null;
  }
}
