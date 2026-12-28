import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApplicationStatus,
  Candidate,
  CandidateProfile,
  Interview,
} from '../models/application.model';
import { PageResponse } from '../models/page.model';
import { pageParams } from '../utils/paged-list';
import { API_URL } from './api';

const RECEIVED = `${API_URL}/recruiters/me/applications`;

/** Candidatures reçues par l'entreprise connectée. */
@Injectable({ providedIn: 'root' })
export class CandidatesService {
  private readonly http = inject(HttpClient);

  /** Filtre de la liste, gardé quand on revient de la fiche d'un candidat. */
  readonly shortlistedOnly = signal(false);

  list(page: number): Observable<PageResponse<Candidate>> {
    return this.http.get<PageResponse<Candidate>>(RECEIVED, {
      params: {
        ...pageParams(page),
        ...(this.shortlistedOnly() && { status: 'SHORTLISTED' satisfies ApplicationStatus }),
      },
    });
  }

  /** Ouvrir un profil marque la candidature comme consultée. */
  open(id: number): Observable<CandidateProfile> {
    return this.http.get<CandidateProfile>(`${RECEIVED}/${id}`);
  }

  setStatus(id: number, status: ApplicationStatus): Observable<Candidate> {
    return this.http.patch<Candidate>(`${RECEIVED}/${id}/status`, { status });
  }

  /** Convoque le candidat, ou remplace la convocation précédente. */
  scheduleInterview(id: number, interview: Interview): Observable<Candidate> {
    return this.http.put<Candidate>(`${RECEIVED}/${id}/interview`, interview);
  }

  cancelInterview(id: number): Observable<Candidate> {
    return this.http.delete<Candidate>(`${RECEIVED}/${id}/interview`);
  }

  photoAddress(id: number): string {
    return `${RECEIVED}/${id}/photo`;
  }

  cv(id: number): Observable<Blob> {
    return this.http.get(`${RECEIVED}/${id}/cv`, { responseType: 'blob' });
  }
}
