import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { AccountStore } from './account-store.service';
import { API_URL } from './api';
import { ApiSessionService } from './api-session.service';
import { Profile } from '../models/account.model';

const ME = `${API_URL}/participants/me`;

export type ProfileFile = 'photo' | 'cv';

/** Ce que le participant modifie lui-même ; le numéro est fixé à l'inscription. */
export interface ProfileUpdate {
  firstName: string;
  lastName: string;
  email: string;
  job: string;
  city: string;
  centerOfInterest: string[];
  whatsappPhone: string;
  githubUrl: string;
  linkedinUrl: string;
  bio: string;
}

type ProfileDto = { [K in keyof ProfileUpdate]: ProfileUpdate[K] | null } & {
  phone: string;
  odcRegistrationNumber: string | null;
  completionScore: number;
  photoUrl: string | null;
  cvPdfUrl: string | null;
};

const toProfile = (dto: ProfileDto): Profile => ({
  firstName: dto.firstName ?? '',
  lastName: dto.lastName ?? '',
  phone: dto.phone,
  email: dto.email ?? '',
  bio: dto.bio ?? '',
  job: dto.job ?? '',
  city: dto.city ?? '',
  centerOfInterest: dto.centerOfInterest ?? [],
  whatsappPhone: dto.whatsappPhone ?? '',
  githubUrl: dto.githubUrl ?? '',
  linkedinUrl: dto.linkedinUrl ?? '',
  hasCv: !!dto.cvPdfUrl,
  odcRegistrationNumber: dto.odcRegistrationNumber ?? undefined,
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
  /** Adresse locale de la photo : l'API exige le jeton, qu'une balise `img` n'envoie pas. */
  private readonly photo = signal<string | undefined>(undefined);
  private photoName: string | null = null;

  readonly profile = computed<Profile | null>(() => {
    if (!this.fromApi()) return this.store.account();
    const profile = this.apiProfile();
    return profile && { ...profile, profilePhoto: this.photo() };
  });
  /** Seul un compte réel, enregistré côté serveur, se modifie. */
  readonly editable = this.fromApi.asReadonly();

  load(): Observable<unknown> {
    const fromApi = this.session.role === 'PARTICIPANT';
    this.fromApi.set(fromApi);
    this.apiProfile.set(null);
    this.showPhoto(null);
    return fromApi ? this.refresh() : of(null);
  }

  refresh(): Observable<unknown> {
    return this.http.get<ProfileDto>(ME).pipe(tap((dto) => this.apply(dto)));
  }

  update(details: ProfileUpdate): Observable<unknown> {
    return this.http.put<ProfileDto>(ME, details).pipe(tap((dto) => this.apply(dto)));
  }

  upload(kind: ProfileFile, file: Blob): Observable<unknown> {
    const body = new FormData();
    body.append('file', file, kind === 'cv' ? 'cv.pdf' : 'photo.jpg');
    return this.http.put<ProfileDto>(`${ME}/${kind}`, body).pipe(tap((dto) => this.apply(dto)));
  }

  download(kind: ProfileFile): Observable<Blob> {
    return this.http.get(`${ME}/${kind}`, { responseType: 'blob' });
  }

  private apply(dto: ProfileDto): void {
    this.apiProfile.set(toProfile(dto));
    if (dto.photoUrl === this.photoName) return;
    this.showPhoto(dto.photoUrl);
  }

  private showPhoto(name: string | null): void {
    this.photoName = name;
    const previous = this.photo();
    if (previous) URL.revokeObjectURL(previous);
    this.photo.set(undefined);
    if (!name) return;
    this.download('photo').subscribe({
      next: (blob) => this.photo.set(URL.createObjectURL(blob)),
      // Photo illisible : les initiales restent affichées.
      error: () => (this.photoName = null),
    });
  }
}
