import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: string;
  manufacturer: string;
  unit: string;
  hsnCode: string;
  gstRate: number;
  isActive: boolean;
  description?: string;
  totalStock: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  gstNo?: string;
  isActive: boolean;
}

export interface MedicineBatch {
  id: string;
  medicineId: string;
  medicineName: string;
  supplierId?: string;
  supplierName?: string;
  batchNo: string;
  mfgDate: string;
  expiryDate: string;
  purchasePrice: number;
  sellingPrice: number;
  initialQty: number;
  currentQty: number;
  isActive: boolean;
  isExpired: boolean;
  isLowStock: boolean;
}

export interface SaleInvoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  prescriptionId?: string;
  patientName?: string;
  patientPhone?: string;
  doctorName?: string;
  subTotal: number;
  discountAmount: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: string;
  paymentMode: string;
  notes?: string;
  createdBy: string;
  items: SaleInvoiceItem[];
}

export interface SaleInvoiceItem {
  id: string;
  medicineId: string;
  medicineName: string;
  batchId?: string;
  batchNo?: string;
  qty: number;
  unitPrice: number;
  discountPercent: number;
  gstRate: number;
  amount: number;
}

@Injectable({ providedIn: 'root' })
export class PharmCareService {
  private apiUrl = environment.apiUrl + '/pharmcare';
  private nexcareApiUrl = environment.apiUrl + '/nexcare';

  constructor(private http: HttpClient) {}

  // NexCare Integration
  getPendingPrescriptions(): Observable<any> {
    // We only want prescriptions that are NOT yet dispensed. We fetch all for now, or assume the endpoint has a filter, 
    // but the NexCare endpoint might just return all. We will filter it in the component if needed.
    return this.http.get(`${this.nexcareApiUrl}/prescriptions?pageSize=100`);
  }

  // Medicines
  getMedicines(search?: string, category?: string): Observable<any> {
    let url = `${this.apiUrl}/medicines?`;
    if (search) url += `search=${search}&`;
    if (category) url += `category=${category}&`;
    return this.http.get(url);
  }

  createMedicine(medicine: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/medicines`, medicine);
  }

  updateMedicine(id: string, medicine: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/medicines/${id}`, medicine);
  }

  // Suppliers
  getSuppliers(search?: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/suppliers${search ? '?search=' + search : ''}`);
  }

  createSupplier(supplier: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/suppliers`, supplier);
  }

  updateSupplier(id: string, supplier: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/suppliers/${id}`, supplier);
  }

  // Stock
  getBatches(medicineId?: string, lowStock?: boolean, nearExpiry?: boolean): Observable<any> {
    let url = `${this.apiUrl}/stock/batches?`;
    if (medicineId) url += `medicineId=${medicineId}&`;
    if (lowStock) url += `lowStock=true&`;
    if (nearExpiry) url += `nearExpiry=true&`;
    return this.http.get(url);
  }

  getAvailableBatches(medicineId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/stock/available/${medicineId}`);
  }

  createBatch(batch: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/stock/batches`, batch);
  }

  getStockBatches(): Observable<any> {
    return this.http.get(`${this.apiUrl}/stock/batches`);
  }

  adjustStock(adjustment: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/stock/adjust`, adjustment);
  }

  // Sales
  getSales(fromDate?: string, toDate?: string, patientName?: string): Observable<any> {
    let url = `${this.apiUrl}/sales?`;
    if (fromDate) url += `fromDate=${fromDate}&`;
    if (toDate) url += `toDate=${toDate}&`;
    if (patientName) url += `patientName=${patientName}&`;
    return this.http.get(url);
  }

  createSale(invoice: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/sales`, invoice);
  }

  // Dashboard
  getDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard`);
  }
}
