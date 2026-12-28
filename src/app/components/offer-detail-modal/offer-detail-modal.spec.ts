import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { OfferDetailModal } from './offer-detail-modal';

describe('OfferDetailModal', () => {
  it('affiche l’offre et le motif d’un refus', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    const fixture = TestBed.createComponent(OfferDetailModal);
    fixture.componentRef.setInput('offer', {
      id: 1,
      title: 'Développeur',
      description: 'Mission complète',
      type: 'CDI',
      presenceType: 'IN_PERSON',
      city: 'Ouagadougou',
      deadline: '2027-09-04',
      status: 'REJECTED',
      moderationComment: 'Salaire non précisé',
      companyName: 'Demo',
      posterUrl: null,
      skills: ['Angular'],
    });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Mission complète');
    expect(text).toContain('Salaire non précisé');
    expect(text).toContain('04/09/2027');
  });
});
