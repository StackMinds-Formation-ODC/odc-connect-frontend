import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MyApplicationModal } from './my-application-modal';

const application = {
  id: 7,
  offerId: 2,
  offerTitle: 'Développeur',
  offerType: 'CDI' as const,
  companyName: 'Alpha',
  appliedAt: '2026-12-28T10:00:00',
  status: 'SENT' as const,
  coverLetter: 'Très motivé',
  interview: null,
};

const open = () => {
  const fixture = TestBed.createComponent(MyApplicationModal);
  fixture.componentRef.setInput('application', application);
  fixture.detectChanges();
  const request = TestBed.inject(HttpTestingController).expectOne((r) =>
    r.url.endsWith('/participants/me/applications/7'),
  );
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  return { fixture, request, text };
};

describe('MyApplicationModal', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('affiche la candidature et l’offre', () => {
    const { fixture, request, text } = open();
    request.flush({
      application: {
        ...application,
        interview: { at: '2027-01-05T10:00:00', location: 'Siège ODC', message: null },
      },
      offer: {
        id: 2,
        title: 'Développeur',
        description: 'Mission complète',
        type: 'CDI',
        presenceType: 'IN_PERSON',
        city: 'Ouagadougou',
        deadline: '2027-09-04',
        status: 'PUBLISHED',
        posterUrl: null,
        skills: ['Angular'],
      },
    });
    fixture.detectChanges();
    for (const expected of [
      'Très motivé',
      'Mission complète',
      'Angular',
      '04/09/2027',
      '05/01/2027 à 10:00',
      'Siège ODC',
    ]) {
      expect(text()).toContain(expected);
    }
  });

  it('prévient quand l’offre n’est plus consultable', () => {
    const { fixture, request, text } = open();
    request.flush({ application, offer: null });
    fixture.detectChanges();
    expect(text()).toContain('Très motivé');
    expect(text()).toContain('en cours de révision');
  });
});
