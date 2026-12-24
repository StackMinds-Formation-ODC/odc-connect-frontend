export type AccountStatus = 'unverified' | 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Account {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  role: 'participant';
  status: AccountStatus;
  failedAttempts: number;
  blockedUntil: number;
  reason?: string;
  city?: string;
  education?: string;
  level?: string;
  skills?: string;
  experience?: string;
  bio?: string;
  profilePhoto?: string;
}

export type OfferType = 'Emploi' | 'Stage' | 'Mission';

export interface Offer {
  id: number;
  title: string;
  company: string;
  type: OfferType;
  domain: string;
  location: string;
  description: string;
  deadline: string;
}

export interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  date: string;
  status: AccountStatus;
  reason?: string;
  /** Vrai pour le compte réellement créé depuis l'inscription. */
  local?: boolean;
}

export const initials = (p: { firstName: string; lastName: string }): string =>
  (p.firstName.charAt(0) + p.lastName.charAt(0)).toUpperCase();
