import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Ticket, TicketRequest } from '../models/railway.models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/tickets`;

  getAll(search?: string): Observable<Ticket[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Ticket[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.baseUrl}/${id}`);
  }

  create(payload: TicketRequest): Observable<Ticket> {
    return this.http.post<Ticket>(this.baseUrl, payload);
  }

  update(id: number, payload: TicketRequest): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  addPnr(id: number, pnr: string): Observable<Ticket> {
    return this.http.post<Ticket>(`${this.baseUrl}/${id}/pnrs`, { value: pnr });
  }

  removePnr(id: number, pnr: string): Observable<Ticket> {
    return this.http.delete<Ticket>(`${this.baseUrl}/${id}/pnrs/${encodeURIComponent(pnr)}`);
  }
}
