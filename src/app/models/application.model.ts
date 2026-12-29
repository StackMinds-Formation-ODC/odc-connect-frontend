import { ApiOffer, OfferType, frenchDate } from './offer.model';

/** Mêmes valeurs que ApplicationStatusEnum côté backend. */
export type ApplicationStatus = 'SENT' | 'VIEWED' | 'SHORTLISTED' | 'APPROVED' | 'REJECTED';

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SENT: 'Envoyée',
  VIEWED: 'Consultée',
  SHORTLISTED: 'Présélectionnée',
  APPROVED: 'Acceptée',
  REJECTED: 'Refusée',
};

export interface Interview {
  /** Date et heure locales, ex. « 2026-12-30T10:00:00 ». */
  at: string;
  location: string;
  message: string | null;
}

/** « 30/12/2026 à 10:00 ». */
export const interviewDate = (interview: Interview): string =>
  `${frenchDate(interview.at.slice(0, 10))} à ${interview.at.slice(11, 16)}`;

/** Candidature du participant connecté. */
export interface ApiApplication {
  id: number;
  offerId: number;
  offerTitle: string;
  offerType: OfferType;
  companyName: string;
  appliedAt: string;
  status: ApplicationStatus;
  coverLetter: string | null;
  /** Absent tant que le candidat n'est pas convoqué. */
  interview: Interview | null;
  /** Vrai jusqu'à la date limite de l'offre, sauf après un refus. */
  cancellable: boolean;
}

export interface ApplicationDetail {
  application: ApiApplication;
  /** Absente quand l'offre est en cours de révision ou retirée. */
  offer: ApiOffer | null;
}

/** Candidature reçue par l'entreprise connectée. */
export interface Candidate {
  id: number;
  offerId: number;
  offerTitle: string;
  firstName: string;
  lastName: string;
  job: string | null;
  appliedAt: string;
  status: ApplicationStatus;
  interview: Interview | null;
}

export interface CandidateProfile {
  application: Candidate;
  coverLetter: string | null;
  contacts: {
    phone: string;
    email: string;
    city: string | null;
    whatsappPhone: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
  };
  bio: string | null;
  centerOfInterest: string[];
  hasPhoto: boolean;
  hasCv: boolean;
  /** Mêmes champs que les listes du profil, voir `PROFILE_LISTS`. */
  background: Record<
    'skills' | 'experiences' | 'formations' | 'projects' | 'languages',
    Record<string, string | number | null>[]
  >;
}

/** Candidature vue par l'administrateur. */
export interface AdminApplication {
  id: number;
  participantName: string;
  phone: string;
  email: string;
  offerTitle: string;
  offerType: OfferType;
  companyName: string;
  appliedAt: string;
  status: ApplicationStatus;
  coverLetter: string | null;
}

/** Compteurs des candidatures du participant connecté. */
export interface ApplicationStats {
  total: number;
  accepted: number;
}
