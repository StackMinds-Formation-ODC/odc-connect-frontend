import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiOffer, OfferType, PresenceType } from '../models/offer.model';
import { API_URL } from './api';

export const COMPANY_OFFERS = `${API_URL}/recruiters/me/offers`;
export const ALL_OFFERS = `${API_URL}/offers`;

/** Compétence du référentiel ; sans catégorie, elle vient de la saisie libre d'un participant. */
export interface Skill {
  name: string;
  category: string | null;
}

export interface OfferInput {
  title: string;
  description: string;
  type: OfferType;
  presenceType: PresenceType;
  city: string;
  deadline: string;
  skills: string[];
}

/** Offres de l'entreprise connectée, et modération par l'administrateur. */
@Injectable({ providedIn: 'root' })
export class OffersApiService {
  private readonly http = inject(HttpClient);

  mine(): Observable<ApiOffer[]> {
    return this.http.get<ApiOffer[]>(COMPANY_OFFERS);
  }

  skills(): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${API_URL}/skills`);
  }

  /** Sans `id`, crée l'offre. Dans les deux cas elle repart en validation. */
  save(input: OfferInput, id?: number): Observable<ApiOffer> {
    return id
      ? this.http.put<ApiOffer>(`${COMPANY_OFFERS}/${id}`, input)
      : this.http.post<ApiOffer>(COMPANY_OFFERS, input);
  }

  uploadPoster(id: number, file: File): Observable<ApiOffer> {
    const body = new FormData();
    body.append('file', file);
    return this.http.put<ApiOffer>(`${COMPANY_OFFERS}/${id}/poster`, body);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${COMPANY_OFFERS}/${id}`);
  }

  all(): Observable<ApiOffer[]> {
    return this.http.get<ApiOffer[]>(ALL_OFFERS);
  }

  moderate(id: number, status: 'PUBLISHED' | 'REJECTED', comment?: string): Observable<ApiOffer> {
    return this.http.patch<ApiOffer>(`${ALL_OFFERS}/${id}/moderation`, { status, comment });
  }
}
