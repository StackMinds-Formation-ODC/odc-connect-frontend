import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiOffer, OfferStatus, OfferType, PresenceType } from '../models/offer.model';
import { PageResponse } from '../models/page.model';
import { pageParams } from '../utils/paged-list';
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

/** Compteurs des offres de l'entreprise ; les offres expirées ne sont pas « publiées ». */
export interface OfferStats {
  total: number;
  published: number;
  pending: number;
  rejected: number;
}

/** Offres de l'entreprise connectée, et modération par l'administrateur. */
@Injectable({ providedIn: 'root' })
export class OffersApiService {
  private readonly http = inject(HttpClient);

  mine(page: number): Observable<PageResponse<ApiOffer>> {
    return this.http.get<PageResponse<ApiOffer>>(COMPANY_OFFERS, { params: pageParams(page) });
  }

  mineStats(): Observable<OfferStats> {
    return this.http.get<OfferStats>(`${COMPANY_OFFERS}/stats`);
  }

  /** Cases à cocher : tout le référentiel d'un coup, que le serveur place en tête. */
  skills(): Observable<Skill[]> {
    return this.http
      .get<PageResponse<Skill>>(`${API_URL}/skills`, { params: { size: 100 } })
      .pipe(map((result) => result.content));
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

  /** Toutes les offres (administrateur), selon le statut affiché. */
  all(page: number, status: OfferStatus | 'all'): Observable<PageResponse<ApiOffer>> {
    return this.http.get<PageResponse<ApiOffer>>(ALL_OFFERS, {
      params: { ...pageParams(page), ...(status !== 'all' && { status }) },
    });
  }

  pendingCount(): Observable<number> {
    return this.http
      .get<PageResponse<ApiOffer>>(ALL_OFFERS, {
        params: { status: 'PENDING_MODERATION', size: 1 },
      })
      .pipe(map((result) => result.totalElements));
  }

  moderate(id: number, status: 'PUBLISHED' | 'REJECTED', comment?: string): Observable<ApiOffer> {
    return this.http.patch<ApiOffer>(`${ALL_OFFERS}/${id}/moderation`, { status, comment });
  }

  /** Retire une offre publiée ; elle repasse en attente de validation. */
  unpublish(id: number): Observable<ApiOffer> {
    return this.http.post<ApiOffer>(`${ALL_OFFERS}/${id}/unpublish`, null);
  }
}
