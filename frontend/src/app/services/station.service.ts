import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Station, StationRequest } from '../models/railway.models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class StationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/stations`;

  getAll(search?: string): Observable<Station[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Station[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Station> {
    return this.http.get<Station>(`${this.baseUrl}/${id}`);
  }

  create(payload: StationRequest): Observable<Station> {
    return this.http.post<Station>(this.baseUrl, payload);
  }

  update(id: number, payload: StationRequest): Observable<Station> {
    return this.http.put<Station>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  addFacility(id: number, facility: string): Observable<Station> {
    return this.http.post<Station>(`${this.baseUrl}/${id}/facilities`, { value: facility });
  }

  removeFacility(id: number, facility: string): Observable<Station> {
    return this.http.delete<Station>(`${this.baseUrl}/${id}/facilities/${encodeURIComponent(facility)}`);
  }
}
