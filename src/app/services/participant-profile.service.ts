import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { AccountStore } from './account-store.service';
import { API_URL } from './api';
import { ApiSessionService } from './api-session.service';
import { Profile } from '../models/account.model';

interface ProfileDto {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  bio: string | null;
  matriculeOdc: string | null;
  completionScore: number;
}

const toProfile = (dto: ProfileDto): Profile => ({
  firstName: dto.firstName,
  lastName: dto.lastName,
  phone: dto.phone,
  email: dto.email,
  bio: dto.bio ?? '',
  matricule: dto.matriculeOdc ?? undefined,
  completion: dto.completionScore,
});

/** Profil affiché : celui de l'API pour un compte réel, sinon le compte de démonstration. */
@Injectable({ providedIn: 'root' })
export class ParticipantProfileService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(ApiSessionService);
  private readonly store = inject(AccountStore);
  private readonly fromApi = signal(false);
  private readonly apiProfile = signal<Profile | null>(null);

  readonly profile = computed<Profile | null>(() =>
    this.fromApi() ? this.apiProfile() : this.store.account(),
  );
  /** L'API ne permet pas encore au participant de modifier son profil. */
  readonly editable = computed(() => !this.fromApi());

  load(): Observable<unknown> {
    const fromApi = this.session.role === 'PARTICIPANT';
    this.fromApi.set(fromApi);
    this.apiProfile.set(null);
    if (!fromApi) return of(null);
    return this.http
      .get<ProfileDto>(`${API_URL}/participants/me`)
      .pipe(tap((dto) => this.apiProfile.set(toProfile(dto))));
  }
}
