import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';

/** Réponse de `POST /api/vivier/import`. */
export interface VivierImport {
  added: number;
  alreadyPresent: number;
  rejectedCount: number;
  /** Premières lignes refusées seulement. */
  rejected: { row: number; value: string }[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class VivierService {
  private readonly http = inject(HttpClient);

  template(): Observable<Blob> {
    return this.http.get(`${API_URL}/vivier/template`, { responseType: 'blob' });
  }

  import(file: File): Observable<VivierImport> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<VivierImport>(`${API_URL}/vivier/import`, body);
  }
}
