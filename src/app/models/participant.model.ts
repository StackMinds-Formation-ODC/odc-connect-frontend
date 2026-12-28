import { AccountStatus } from './account.model';

export interface Participant {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  date: string;
  status: AccountStatus;
  email: string;
  odcRegistrationNumber: string | null;
  job: string | null;
  city: string | null;
  bio: string | null;
  whatsappPhone: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  /** Codes de `InterestEnum`. */
  centerOfInterest: string[];
  completion: number;
}

/** Compteurs calculés par l'API sur tous les participants, pas seulement la page affichée. */
export interface ParticipantStats {
  total: number;
  active: number;
  revoked: number;
}
