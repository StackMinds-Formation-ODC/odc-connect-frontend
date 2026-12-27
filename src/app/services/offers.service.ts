import { Injectable, signal } from '@angular/core';
import { DEMO_OFFERS } from '../data/offers.mock';
import { Offer } from '../models/offer.model';

@Injectable({ providedIn: 'root' })
export class OffersService {
  readonly offers = signal<readonly Offer[]>(DEMO_OFFERS).asReadonly();
}
