import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  supplierId: string;
  supplierName: string;
  status: string;
  totalAmount: number;
  notes?: string;
  createdBy: string;
  items: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: string;
  medicineId: string;
  medicineName: string;
  orderedQty: number;
  receivedQty: number;
  unitPrice: number;
  gstRate: number;
}

export interface StockAdjustment {
  id: string;
  batchId: string;
  batchNo?: string;
  medicineName?: string;
  adjustmentDate: string;
  qtyAdjusted: number;
  reason: string;
  adjustedBy: string;
}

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

@Injectable({ providedIn: 'root' })
export class MediFlowService {
  private apiUrl = environment.apiUrl + '/pharmcare'; // Reusing PharmCare backend for unified inventory

  constructor(private http: HttpClient) {}

  // Purchase Orders
  getPurchaseOrders(status?: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/purchases${status ? '?status=' + status : ''}`);
  }

  createPurchaseOrder(po: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/purchases`, po);
  }

  receiveGoods(poId: string, receivedItems: any[]): Observable<any> {
    const payload = {
      purchaseOrderId: poId,
      items: receivedItems
    };
    return this.http.post(`${this.apiUrl}/purchases/receive`, payload);
  }

  getPurchaseOrderById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/purchases/${id}`);
  }

  cancelPurchaseOrder(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/purchases/${id}/cancel`, {});
  }

  // Stock
  getStockBatches(lowStock?: boolean, nearExpiry?: boolean): Observable<any> {
    let url = `${this.apiUrl}/stock/batches?`;
    if (lowStock) url += `lowStock=true&`;
    if (nearExpiry) url += `nearExpiry=true&`;
    return this.http.get(url);
  }

  adjustStock(adjustment: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/stock/adjust`, adjustment);
  }

  // Suppliers
  getSuppliers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/suppliers`);
  }

  createSupplier(supplier: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/suppliers`, supplier);
  }

  updateSupplier(id: string, supplier: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/suppliers/${id}`, supplier);
  }

  deleteSupplier(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/suppliers/${id}`);
  }

  // Reports (Note: These hit the MediFlow dedicated controller, not PharmCare)
  getInventoryValuation(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/mediflow/reports/valuation`);
  }

  getSupplierFulfillment(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/mediflow/reports/fulfillment`);
  }

  getWastageReport(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/mediflow/reports/wastage`);
  }

  // Medicines
  getMedicines(): Observable<any> {
    return this.http.get(`${this.apiUrl}/medicines`);
  }

  createMedicine(medicine: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/medicines`, medicine);
  }

  updateMedicine(id: string, medicine: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/medicines/${id}`, medicine);
  }

  // Stock Batches
  getBatches(medicineId?: string, lowStock?: boolean, nearExpiry?: boolean): Observable<any> {
    let url = `${this.apiUrl}/stock/batches?`;
    if (medicineId) url += `medicineId=${medicineId}&`;
    if (lowStock) url += `lowStock=true&`;
    if (nearExpiry) url += `nearExpiry=true&`;
    return this.http.get(url);
  }

  createBatch(batch: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/stock/batches`, batch);
  }

  // Dashboard stats
  getDashboardStats(): Observable<any> {
    // Re-use PharmCare dashboard endpoint for now
    return this.http.get(`${this.apiUrl}/dashboard`);
  }
}
