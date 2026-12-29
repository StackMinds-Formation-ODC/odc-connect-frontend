import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  AdminApplication,
  ApiApplication,
  ApplicationDetail,
  ApplicationStats,
  ApplicationStatus,
} from '../models/application.model';
import { ApiOffer, posterAddress } from '../models/offer.model';
import { PageResponse } from '../models/page.model';
import { API_URL } from './api';
import { ApiSessionService } from './api-session.service';
import { PagedList, emptyPage, pageParams } from '../utils/paged-list';

const MINE = `${API_URL}/participants/me/applications`;

/** Candidatures du participant connecté, et liste complète pour l’administrateur. */
@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(ApiSessionService);
  private readonly counts = signal<ApplicationStats>({ total: 0, accepted: 0 });

  /** Candidatures du participant connecté, page par page. */
  readonly mine = new PagedList<ApiApplication>((page) =>
    this.canApply
      ? this.http.get<PageResponse<ApiApplication>>(MINE, { params: pageParams(page) })
      : of(emptyPage<ApiApplication>()),
  );
  readonly stats = this.counts.asReadonly();

  /** Le compte de démonstration n'existe pas dans l'API : il ne postule pas. */
  get canApply(): boolean {
    return this.session.role === 'PARTICIPANT';
  }

  loadStats(): void {
    this.counts.set({ total: 0, accepted: 0 });
    if (!this.canApply) return;
    this.http.get<ApplicationStats>(`${MINE}/stats`).subscribe({
      next: (stats) => this.counts.set(stats),
      // L'accueil reste utilisable : les compteurs restent à zéro.
      error: () => this.counts.set({ total: 0, accepted: 0 }),
    });
  }

  /** Toutes les candidatures (administrateur) ; `page` commence à 1, statut vide : tous. */
  search(
    page: number,
    search: string,
    status: ApplicationStatus | '',
  ): Observable<PageResponse<AdminApplication>> {
    return this.http.get<PageResponse<AdminApplication>>(`${API_URL}/applications`, {
      params: { ...pageParams(page), search: search.trim(), ...(status && { status }) },
    });
  }

  detail(id: number): Observable<ApplicationDetail> {
    return this.http.get<ApplicationDetail>(`${MINE}/${id}`);
  }

  /** Affiche de l'offre visée : servie même quand l'offre a expiré. */
  posterOf(id: number, offer: ApiOffer): string | null {
    return posterAddress(MINE, { ...offer, id });
  }

  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${MINE}/${id}`);
  }

  apply(offerId: number, coverLetter: string): Observable<ApiApplication> {
    return this.http.post<ApiApplication>(MINE, { offerId, coverLetter });
  }
}
