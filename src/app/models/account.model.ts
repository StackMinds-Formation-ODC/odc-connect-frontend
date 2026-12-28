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

/** Ce que l'espace participant affiche. */
export type Profile = Pick<
  Account,
  | 'firstName'
  | 'lastName'
  | 'phone'
  | 'email'
  | 'city'
  | 'education'
  | 'level'
  | 'skills'
  | 'experience'
  | 'bio'
  | 'profilePhoto'
> & {
  odcRegistrationNumber?: string;
  job?: string;
  centerOfInterest?: string[];
  whatsappPhone?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  hasCv?: boolean;
  /** Score calculé par le serveur ; absent pour le compte de démonstration. */
  completion?: number;
};
