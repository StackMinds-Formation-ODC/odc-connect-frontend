import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { DEMO_OFFERS } from '../data/offers.mock';
import { ApiOffer, Offer, PRESENCE_LABELS, frenchDate, posterAddress } from '../models/offer.model';
import { API_URL } from './api';
import { ApiSessionService } from './api-session.service';

const PUBLISHED = `${API_URL}/offers/published`;

const toOffer = (dto: ApiOffer): Offer => ({
  id: dto.id,
  title: dto.title,
  company: dto.companyName,
  type: dto.type,
  location:
    dto.presenceType === 'IN_PERSON'
      ? dto.city
      : `${dto.city} · ${PRESENCE_LABELS[dto.presenceType]}`,
  description: dto.description,
  deadline: frenchDate(dto.deadline),
  skills: dto.skills,
  posterApi: posterAddress(PUBLISHED, dto) ?? undefined,
});

/** Offres du participant : celles de l'API pour un compte réel, sinon la maquette. */
@Injectable({ providedIn: 'root' })
export class OffersService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(ApiSessionService);
  private readonly list = signal<readonly Offer[]>([]);
  private readonly error = signal(false);

  readonly offers = this.list.asReadonly();
  readonly failed = this.error.asReadonly();

  load(): void {
    this.error.set(false);
    if (this.session.role !== 'PARTICIPANT') {
      this.list.set(DEMO_OFFERS);
      return;
    }
    this.list.set([]);
    this.http.get<ApiOffer[]>(PUBLISHED).subscribe({
      next: (offers) => this.list.set(offers.map(toOffer)),
      error: () => this.error.set(true),
    });
  }
}
