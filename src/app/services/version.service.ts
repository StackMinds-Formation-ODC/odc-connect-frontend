import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from './api';

@Injectable({ providedIn: 'root' })
export class VersionService {
  private readonly http = inject(HttpClient);

  /** Version du serveur en cours d'exécution. */
  server(): Observable<string> {
    return this.http
      .get<{ version: string }>(`${API_URL}/version`)
      .pipe(map((response) => response.version));
  }
}
