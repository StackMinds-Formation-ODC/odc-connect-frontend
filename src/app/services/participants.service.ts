import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AccountStatus } from '../models/account.model';
import { Participant } from '../models/participant.model';

interface ParticipantDto {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
}

const toParticipant = (dto: ParticipantDto): Participant => ({
  id: dto.id,
  firstName: dto.firstName,
  lastName: dto.lastName,
  phone: dto.phone,
  date: new Date(dto.createdAt).toLocaleDateString('fr-FR'),
  status: dto.status.toLowerCase() as AccountStatus,
});

@Injectable({ providedIn: 'root' })
export class ParticipantsService {
  private readonly http = inject(HttpClient);
  private readonly list = signal<Participant[]>([]);
  readonly participants = this.list.asReadonly();

  load(): Observable<ParticipantDto[]> {
    return this.http
      .get<ParticipantDto[]>(`${API_URL}/participants`)
      .pipe(tap((dtos) => this.list.set(dtos.map(toParticipant))));
  }

  decide(id: number, status: 'approved' | 'rejected', comment?: string): Observable<unknown> {
    return this.http
      .patch(`${API_URL}/admins/users/${id}/status`, { status: status.toUpperCase(), comment })
      .pipe(
        tap(() =>
          this.list.update((list) => list.map((p) => (p.id === id ? { ...p, status } : p))),
        ),
      );
  }
}
