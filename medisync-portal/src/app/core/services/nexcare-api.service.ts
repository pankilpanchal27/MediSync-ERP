import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> { success: boolean; message: string; data: T; }
export interface PagedResult<T> { items: T[]; totalCount: number; page: number; pageSize: number; totalPages: number; }

@Injectable({ providedIn: 'root' })
export class NexCareApiService {
  private readonly BASE = `${environment.apiUrl}/nexcare`;
  private http = inject(HttpClient);

  // ─── Shared / PharmCare ──────────────────────────────────
  getMedicines(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${environment.apiUrl}/pharmcare/medicines?pageSize=1000`);
  }

  // ─── Patients ────────────────────────────────────────────
  getPatients(page = 1, pageSize = 20, search?: string, doctorId?: string): Observable<ApiResponse<PagedResult<any>>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) params = params.set('search', search);
    if (doctorId) params = params.set('doctorId', doctorId);
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/patients`, { params });
  }
  getPatient(id: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/patients/${id}`);
  }
  createPatient(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/patients`, data);
  }
  updatePatient(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.BASE}/patients/${id}`, data);
  }
  deletePatient(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.BASE}/patients/${id}`);
  }
  searchPatients(term: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/patients/search?term=${term}`);
  }

  // ─── Doctors ───────────────────────────────────────────
  getDoctors(page = 1, pageSize = 20, search?: string, departmentId?: string): Observable<ApiResponse<PagedResult<any>>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) params = params.set('search', search);
    if (departmentId) params = params.set('departmentId', departmentId);
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/doctors`, { params });
  }
  getDoctor(id: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/doctors/${id}`);
  }
  getDoctorByUserId(userId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/doctors/by-user/${userId}`);
  }
  createDoctor(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/doctors`, data);
  }
  updateDoctor(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.BASE}/doctors/${id}`, data);
  }
  deleteDoctor(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.BASE}/doctors/${id}`);
  }
  getDoctorsByDepartment(departmentId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/doctors/by-department/${departmentId}`);
  }

  // ─── Departments ───────────────────────────────────────
  getDepartments(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/departments`);
  }
  createDepartment(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/departments`, data);
  }
  updateDepartment(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.BASE}/departments/${id}`, data);
  }
  deleteDepartment(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.BASE}/departments/${id}`);
  }

  // ─── Appointments ──────────────────────────────────────
  getAppointments(params: any = {}): Observable<ApiResponse<PagedResult<any>>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/appointments`, { params: p });
  }
  getTodayAppointments(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/appointments/today`);
  }
  createAppointment(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/appointments`, data);
  }
  updateAppointmentStatus(id: string, status: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.BASE}/appointments/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } });
  }

  // ─── EMR ───────────────────────────────────────────────
  getEMRRecords(params?: any): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/emr`, { params });
  }
  getEMRByPatient(patientId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/emr/patient/${patientId}`);
  }
  createEMR(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/emr`, data);
  }
  updateEMR(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.BASE}/emr/${id}`, data);
  }

  // ─── Prescriptions ─────────────────────────────────────
  getPrescriptions(params?: any): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/prescriptions`, { params });
  }
  getPrescriptionsByPatient(patientId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/prescriptions/patient/${patientId}`);
  }
  createPrescription(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/prescriptions`, data);
  }

  // ─── Billing ───────────────────────────────────────────
  getBills(params: any = {}): Observable<ApiResponse<PagedResult<any>>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/billing`, { params: p });
  }
  getBill(id: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/billing/${id}`);
  }
  createBill(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/billing`, data);
  }
  addPayment(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/billing/payment`, data);
  }

  // ─── Lab ───────────────────────────────────────────────
  getLabOrders(params: any = {}): Observable<ApiResponse<PagedResult<any>>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/lab`, { params: p });
  }
  createLabOrder(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/lab`, data);
  }
  addLabReport(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/lab/report`, data);
  }
  updateLabStatus(id: string, status: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.BASE}/lab/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } });
  }

  // ─── Radiology Orders ────────────────────────────────────────
  getRadiologyOrders(params: any = {}): Observable<ApiResponse<PagedResult<any>>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/radiologyorders`, { params: p });
  }
  getRadiologyOrdersByPatient(patientId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.BASE}/radiologyorders/by-patient/${patientId}`);
  }
  createRadiologyOrder(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/radiologyorders`, data);
  }
  addRadiologyReport(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/radiologyorders/${id}/report`, data);
  }
  updateRadiologyOrderStatus(id: string, status: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.BASE}/radiologyorders/${id}/status`, { status });
  }
  updateRadiologyOrderPayment(id: string, isPaid: boolean): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.BASE}/radiologyorders/${id}/payment`, { isPaid });
  }


  // ─── Staff ─────────────────────────────────────────────
  getStaff(params: any = {}): Observable<ApiResponse<PagedResult<any>>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<ApiResponse<PagedResult<any>>>(`${this.BASE}/staff`, { params: p });
  }
  createStaff(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.BASE}/staff`, data);
  }
  updateStaff(id: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.BASE}/staff/${id}`, data);
  }
  updateStaffStatus(id: string, isActive: boolean): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.BASE}/staff/${id}/status`, JSON.stringify(isActive), { headers: { 'Content-Type': 'application/json' } });
  }
  deleteStaff(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.BASE}/staff/${id}`);
  }

  // ─── Dashboard ─────────────────────────────────────────
  getDashboard(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.BASE}/dashboard`);
  }

  // ─── Auth ───────────────────────────────────────────────
  /** Admin only: reset any user's password by user ID */
  resetUserPassword(userId: string, newPassword: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${environment.apiUrl}/auth/reset-password`, { userId, newPassword });
  }

  /** Any user: change their own password */
  changeOwnPassword(currentPassword: string, newPassword: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword });
  }
}
