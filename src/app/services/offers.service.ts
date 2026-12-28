import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';
import { DEMO_OFFERS } from '../data/offers.mock';
import {
  ApiOffer,
  Offer,
  OfferType,
  PRESENCE_LABELS,
  SentApplication,
  frenchDate,
  posterAddress,
} from '../models/offer.model';
import { PageResponse } from '../models/page.model';
import { PAGE_SIZE, PagedList, pageParams } from '../utils/paged-list';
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
  application: dto.application,
});

export interface OfferFilters {
  search: string;
  type: OfferType | '';
  /** Offres de démonstration seulement. */
  domain: string;
}

const NO_FILTER: OfferFilters = { search: '', type: '', domain: '' };

const matches = (offer: Offer, { search, type, domain }: OfferFilters): boolean => {
  const term = search.toLowerCase().trim();
  return (
    [offer.title, offer.company, offer.description, offer.location, ...(offer.skills ?? [])].some(
      (value) => value.toLowerCase().includes(term),
    ) &&
    (!type || offer.type === type) &&
    (!domain || offer.domain === domain)
  );
};

/** Offres du participant : celles de l'API pour un compte réel, sinon la maquette. */
@Injectable({ providedIn: 'root' })
export class OffersService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(ApiSessionService);
  private filters = NO_FILTER;
  readonly list = new PagedList<Offer>((page) => this.fetch(page));

  get isDemo(): boolean {
    return this.session.role !== 'PARTICIPANT';
  }

  /** Première page, sans filtre. */
  load(): void {
    this.filters = NO_FILTER;
    this.list.reset();
  }

  /** La saisie attend la fin de la frappe ; un choix dans une liste agit tout de suite. */
  filter(changes: Partial<OfferFilters>): void {
    this.filters = { ...this.filters, ...changes };
    if ('search' in changes) this.list.search();
    else this.list.goTo(1);
  }

  markApplied(id: number, application: SentApplication): void {
    this.list.patch((offer) => (offer.id === id ? { ...offer, application } : offer));
  }

  private fetch(page: number): Observable<PageResponse<Offer>> {
    if (this.isDemo) {
      const found = DEMO_OFFERS.filter((offer) => matches(offer, this.filters));
      return of({
        content: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        page: page - 1,
        size: PAGE_SIZE,
        totalElements: found.length,
        totalPages: Math.ceil(found.length / PAGE_SIZE),
      });
    }
    const { search, type } = this.filters;
    return this.http
      .get<PageResponse<ApiOffer>>(PUBLISHED, {
        params: { ...pageParams(page), search: search.trim(), ...(type && { type }) },
      })
      .pipe(map((result) => ({ ...result, content: result.content.map(toOffer) })));
  }
}
