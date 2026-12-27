import { TestBed } from '@angular/core/testing';
import { DEMO_OFFERS } from '../../data/offers.mock';
import { OfferModal } from './offer-modal';

describe('OfferModal', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(OfferModal);
    fixture.componentRef.setInput('offer', DEMO_OFFERS[0]);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
