import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Passenger, PassengerRequest } from '../models/railway.models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class PassengerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/passengers`;

  getAll(search?: string): Observable<Passenger[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Passenger[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Passenger> {
    return this.http.get<Passenger>(`${this.baseUrl}/${id}`);
  }

  create(payload: PassengerRequest): Observable<Passenger> {
    return this.http.post<Passenger>(this.baseUrl, payload);
  }

  update(id: number, payload: PassengerRequest): Observable<Passenger> {
    return this.http.put<Passenger>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  addPhone(id: number, phone: string): Observable<Passenger> {
    return this.http.post<Passenger>(`${this.baseUrl}/${id}/phones`, { value: phone });
  }

  removePhone(id: number, phone: string): Observable<Passenger> {
    return this.http.delete<Passenger>(`${this.baseUrl}/${id}/phones/${encodeURIComponent(phone)}`);
  }

  addLanguage(id: number, language: string): Observable<Passenger> {
    return this.http.post<Passenger>(`${this.baseUrl}/${id}/languages`, { value: language });
  }

  removeLanguage(id: number, language: string): Observable<Passenger> {
    return this.http.delete<Passenger>(`${this.baseUrl}/${id}/languages/${encodeURIComponent(language)}`);
  }
}
