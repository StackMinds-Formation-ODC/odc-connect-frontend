import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AccountStatus } from '../models/account.model';
import { PageResponse } from '../models/page.model';
import { Participant, ParticipantStats } from '../models/participant.model';

interface ParticipantDto {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  email: string;
  odcRegistrationNumber: string | null;
  job: string | null;
  city: string | null;
  bio: string | null;
  whatsappPhone: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  centerOfInterest: string[] | null;
  completionScore: number | null;
}

const toParticipant = (dto: ParticipantDto): Participant => ({
  id: dto.id,
  firstName: dto.firstName,
  lastName: dto.lastName,
  phone: dto.phone,
  date: new Date(dto.createdAt).toLocaleDateString('fr-FR'),
  status: dto.status.toLowerCase() as AccountStatus,
  email: dto.email,
  odcRegistrationNumber: dto.odcRegistrationNumber,
  job: dto.job,
  city: dto.city,
  bio: dto.bio,
  whatsappPhone: dto.whatsappPhone,
  githubUrl: dto.githubUrl,
  linkedinUrl: dto.linkedinUrl,
  centerOfInterest: dto.centerOfInterest ?? [],
  completion: dto.completionScore ?? 0,
});

const PAGE_SIZE = 20;

@Injectable({ providedIn: 'root' })
export class ParticipantsService {
  private readonly http = inject(HttpClient);
  private readonly list = signal<Participant[]>([]);
  private readonly position = signal({ page: 1, totalPages: 1 });
  private readonly counts = signal<ParticipantStats>({ total: 0, active: 0, revoked: 0 });
  /** Participants de la page affichée. */
  readonly participants = this.list.asReadonly();
  /** Page affichée (à partir de 1) et nombre de pages de la recherche en cours. */
  readonly pagination = this.position.asReadonly();
  readonly stats = this.counts.asReadonly();

  load(page: number, search: string): Observable<PageResponse<ParticipantDto>> {
    return this.http
      .get<PageResponse<ParticipantDto>>(`${API_URL}/participants`, {
        params: { page: page - 1, size: PAGE_SIZE, search: search.trim() },
      })
      .pipe(
        tap((result) => {
          this.list.set(result.content.map(toParticipant));
          this.position.set({ page: result.page + 1, totalPages: Math.max(1, result.totalPages) });
        }),
      );
  }

  loadStats(): Observable<ParticipantStats> {
    return this.http
      .get<ParticipantStats>(`${API_URL}/participants/stats`)
      .pipe(tap((stats) => this.counts.set(stats)));
  }

  /** Révoque (`false`) ou rétablit (`true`) l'accès ; il n'y a pas de validation à l'inscription. */
  setAccess(id: number, allowed: boolean): Observable<unknown> {
    const status = allowed ? 'approved' : 'suspended';
    return this.http
      .patch(`${API_URL}/admins/users/${id}/status`, { status: status.toUpperCase() })
      .pipe(
        tap(() => {
          this.list.update((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
          const shift = allowed ? 1 : -1;
          this.counts.update((c) => ({
            ...c,
            active: c.active + shift,
            revoked: c.revoked - shift,
          }));
        }),
      );
  }
}
