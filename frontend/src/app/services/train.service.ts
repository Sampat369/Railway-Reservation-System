import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Train, TrainRequest } from '../models/railway.models';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class TrainService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/trains`;

  getAll(search?: string): Observable<Train[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Train[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Train> {
    return this.http.get<Train>(`${this.baseUrl}/${id}`);
  }

  create(payload: TrainRequest): Observable<Train> {
    return this.http.post<Train>(this.baseUrl, payload);
  }

  update(id: number, payload: TrainRequest): Observable<Train> {
    return this.http.put<Train>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  assignStation(trainId: number, stationId: number): Observable<Train> {
    return this.http.post<Train>(`${this.baseUrl}/${trainId}/stations/${stationId}`, {});
  }

  removeStation(trainId: number, stationId: number): Observable<Train> {
    return this.http.delete<Train>(`${this.baseUrl}/${trainId}/stations/${stationId}`);
  }
}
