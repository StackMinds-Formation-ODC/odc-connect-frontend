import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

const KEY = 'odcRegistration';

export const RESEND_DELAY_MS = 60 * 1000;

/** Avancement de l'inscription ; l'API reste seule juge du code et de la vérification. */
export interface Registration {
  phone: string;
  sentAt: number;
  expiresAt: number;
  /** Renvoyé par l'API en développement seulement. */
  demoCode?: string;
  /** Présent une fois le code accepté. */
  verificationToken?: string;
}

export interface ParticipantDetails {
  firstName: string;
  lastName: string;
  email: string;
  bio: string;
  password: string;
}

interface CodeSent {
  phone: string;
  expiresInSeconds: number;
  demoCode?: string;
}

/** Message à afficher pour un refus de l'API. */
export function apiMessage(error: HttpErrorResponse): string {
  const invalid = Object.values<string>(error.error?.validationErrors ?? {})[0];
  return (
    (error.status && (invalid ?? error.error?.message)) ||
    'Serveur injoignable. Réessayez plus tard.'
  );
}

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private readonly http = inject(HttpClient);

  get current(): Registration | null {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  }

  requestCode(phone: string): Observable<CodeSent> {
    return this.http.post<CodeSent>(`${API_URL}/registrations/otp`, { phone }).pipe(
      tap((sent) =>
        this.save({
          phone: sent.phone,
          sentAt: Date.now(),
          expiresAt: Date.now() + sent.expiresInSeconds * 1000,
          demoCode: sent.demoCode,
        }),
      ),
    );
  }

  verifyCode(code: string): Observable<{ verificationToken: string }> {
    const registration = this.current!;
    return this.http
      .post<{ verificationToken: string }>(`${API_URL}/registrations/otp/verification`, {
        phone: registration.phone,
        code,
      })
      .pipe(tap(({ verificationToken }) => this.save({ ...registration, verificationToken })));
  }

  register(details: ParticipantDetails): Observable<unknown> {
    const { phone, verificationToken } = this.current!;
    return this.http
      .post(`${API_URL}/registrations`, {
        verificationToken,
        participant: { ...details, phone },
      })
      .pipe(tap(() => this.clear()));
  }

  clear(): void {
    sessionStorage.removeItem(KEY);
  }

  private save(registration: Registration): void {
    sessionStorage.setItem(KEY, JSON.stringify(registration));
  }
}
