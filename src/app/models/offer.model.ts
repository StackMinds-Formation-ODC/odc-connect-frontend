import type { ApplicationStatus } from './application.model';

/** Mêmes valeurs que OfferTypeEnum côté backend. */
export type OfferType = 'CDD' | 'CDI' | 'STAGE' | 'FREELANCE';

export const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  CDD: 'CDD',
  CDI: 'CDI',
  STAGE: 'Stage',
  FREELANCE: 'Freelance',
};

/** Affiche des offres qui n'ont pas la leur. */
export const DEFAULT_POSTER = 'images/offers/default.svg';

export interface SentApplication {
  appliedAt: string;
  status: ApplicationStatus;
}

export interface Offer {
  id: number;
  title: string;
  company: string;
  type: OfferType;
  /** Seulement sur les offres de démonstration : l'API ne connaît pas de domaine. */
  domain?: string;
  skills?: string[];
  location: string;
  description: string;
  deadline: string;
  application?: SentApplication | null;
  /** Adresse de l'affiche ; absente : DEFAULT_POSTER est affichée. */
  poster?: string;
  /** Affiche enregistrée dans l'API, à télécharger avec le jeton. */
  posterApi?: string;
}

/** Mêmes valeurs que OfferPresenceTypeEnum côté backend. */
export type PresenceType = 'IN_PERSON' | 'REMOTE_WORK' | 'PART_TIME';

export const PRESENCE_LABELS: Record<PresenceType, string> = {
  IN_PERSON: 'Présentiel',
  REMOTE_WORK: 'Télétravail',
  PART_TIME: 'Temps partiel',
};

/** Mêmes valeurs que OfferStatusEnum côté backend. */
export type OfferStatus = 'PENDING_MODERATION' | 'PUBLISHED' | 'REJECTED' | 'EXPIRED';

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  PENDING_MODERATION: 'En attente de validation',
  PUBLISHED: 'Publiée',
  REJECTED: 'Refusée',
  EXPIRED: 'Expirée',
};

/** Offre telle que l'API la renvoie. */
export interface ApiOffer {
  id: number;
  title: string;
  description: string;
  type: OfferType;
  presenceType: PresenceType;
  city: string;
  deadline: string;
  status: OfferStatus;
  moderationComment: string | null;
  companyName: string;
  posterUrl: string | null;
  skills: string[];
  /** Offres publiées seulement : la candidature du participant connecté. */
  application?: SentApplication | null;
}

/** Date du jour au format de l'API (AAAA-MM-JJ), à l'heure locale. */
export const isoToday = (): string => new Date().toLocaleDateString('en-CA');

export const frenchDate = (iso: string): string => iso.split('-').reverse().join('/');

/** Une offre publiée dont la date limite est passée n'est plus visible des participants. */
export const displayedStatus = (offer: ApiOffer): OfferStatus =>
  offer.status === 'PUBLISHED' && offer.deadline < isoToday() ? 'EXPIRED' : offer.status;

/** Le nom du fichier change avec l'affiche : il force son rechargement. */
export const posterAddress = (base: string, offer: ApiOffer): string | null =>
  offer.posterUrl ? `${base}/${offer.id}/poster?v=${offer.posterUrl}` : null;
