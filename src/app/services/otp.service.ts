import { Injectable } from '@angular/core';

export type OtpPurpose = 'recovery';

export interface OtpChallenge {
  destination: string;
  code: string;
  expiresAt: number;
  attempts: number;
  lockedUntil: number;
  verified: boolean;
}

export type OtpResult =
  { status: 'ok' | 'locked' | 'expired' | 'format' } | { status: 'wrong'; attempts: number };

export const OTP_DURATION_MS = 5 * 60 * 1000;
export const OTP_LOCK_MS = 15 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 3;

/** Récupération de mot de passe : codes simulés dans le navigateur. En production, l'API les génère, les envoie et les vérifie. */
@Injectable({ providedIn: 'root' })
export class OtpService {
  get(purpose: OtpPurpose): OtpChallenge | null {
    return JSON.parse(sessionStorage.getItem(this.key(purpose)) ?? 'null');
  }

  issue(purpose: OtpPurpose, destination: string): OtpChallenge {
    return this.save(purpose, {
      destination,
      code: String(Math.floor(100000 + Math.random() * 900000)),
      expiresAt: Date.now() + OTP_DURATION_MS,
      attempts: 0,
      lockedUntil: 0,
      verified: false,
    });
  }

  /** Nouveau code pour la même destination ; refusé pendant un blocage. */
  renew(purpose: OtpPurpose): OtpChallenge | null {
    const current = this.get(purpose);
    if (!current || Date.now() < current.lockedUntil) return null;
    return this.issue(purpose, current.destination);
  }

  verify(purpose: OtpPurpose, entered: string): OtpResult {
    const challenge = this.get(purpose);
    const now = Date.now();
    if (!challenge) return { status: 'expired' };
    if (now < challenge.lockedUntil) return { status: 'locked' };
    if (now >= challenge.expiresAt) return { status: 'expired' };
    if (!/^\d{6}$/.test(entered)) return { status: 'format' };

    // Un blocage terminé remet le compteur à zéro.
    if (challenge.lockedUntil) {
      challenge.attempts = 0;
      challenge.lockedUntil = 0;
    }

    if (entered !== challenge.code) {
      challenge.attempts++;
      const locked = challenge.attempts >= OTP_MAX_ATTEMPTS;
      if (locked) challenge.lockedUntil = now + OTP_LOCK_MS;
      this.save(purpose, challenge);
      return locked ? { status: 'locked' } : { status: 'wrong', attempts: challenge.attempts };
    }

    this.save(purpose, { ...challenge, verified: true });
    return { status: 'ok' };
  }

  clear(purpose: OtpPurpose): void {
    sessionStorage.removeItem(this.key(purpose));
  }

  private save(purpose: OtpPurpose, challenge: OtpChallenge): OtpChallenge {
    sessionStorage.setItem(this.key(purpose), JSON.stringify(challenge));
    return challenge;
  }

  private key(purpose: OtpPurpose): string {
    return `odcOtp:${purpose}`;
  }
}
