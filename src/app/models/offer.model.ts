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
