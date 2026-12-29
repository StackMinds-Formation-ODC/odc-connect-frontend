import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';

export interface Count {
  key: string;
  value: number;
}

/** Réponse de `GET /api/statistics` ; les clés sont des énumérations, des mois ou des tranches. */
export interface Statistics {
  participants: {
    vivier: number;
    registered: number;
    eligible: number;
    applied: number;
    accepted: number;
    total: number;
    revoked: number;
  };
  companies: { total: number; active: number; recruiting: number };
  interviews: number;
  applicationsByStatus: Count[];
  applicationsByMonth: Count[];
  registrationsByMonth: Count[];
  completion: Count[];
  offersByStatus: Count[];
  offersByType: Count[];
  topOffers: { title: string; companyName: string; applications: number }[];
  participantSkills: Count[];
  offerSkills: Count[];
}

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly http = inject(HttpClient);

  load(): Observable<Statistics> {
    return this.http.get<Statistics>(`${API_URL}/statistics`);
  }
}
