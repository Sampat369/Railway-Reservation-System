import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PlatformAllocation, PlatformAllocationRequest } from '../models/railway.models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class PlatformAllocationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/platform-allocations`;

  getAll(search?: string): Observable<PlatformAllocation[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<PlatformAllocation[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<PlatformAllocation> {
    return this.http.get<PlatformAllocation>(`${this.baseUrl}/${id}`);
  }

  create(payload: PlatformAllocationRequest): Observable<PlatformAllocation> {
    return this.http.post<PlatformAllocation>(this.baseUrl, payload);
  }

  update(id: number, payload: PlatformAllocationRequest): Observable<PlatformAllocation> {
    return this.http.put<PlatformAllocation>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  associateTicket(allocationId: number, ticketId: number): Observable<PlatformAllocation> {
    return this.http.post<PlatformAllocation>(`${this.baseUrl}/${allocationId}/tickets/${ticketId}`, {});
  }

  dissociateTicket(allocationId: number, ticketId: number): Observable<PlatformAllocation> {
    return this.http.delete<PlatformAllocation>(`${this.baseUrl}/${allocationId}/tickets/${ticketId}`);
  }
}
