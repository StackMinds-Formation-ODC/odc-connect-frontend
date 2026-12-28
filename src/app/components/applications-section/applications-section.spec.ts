import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApplicationsSection } from './applications-section';

const text = (fixture: { nativeElement: unknown }) =>
  (fixture.nativeElement as HTMLElement).textContent ?? '';

const page = (content: object[]) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
});

describe('ApplicationsSection', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });
  afterEach(() => sessionStorage.clear());

  it('has no application for the demo account', () => {
    const fixture = TestBed.createComponent(ApplicationsSection);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectNone(() => true);
    expect(text(fixture)).toContain('Aucune candidature');
  });

  it('lists the applications of the participant with their status', () => {
    const session = { token: 'x', role: 'PARTICIPANT', expiresAt: Date.now() + 60_000 };
    sessionStorage.setItem('odcSession', JSON.stringify(session));
    const fixture = TestBed.createComponent(ApplicationsSection);
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.endsWith('/participants/me/applications'))
      .flush(
        page([
          {
            id: 1,
            offerId: 2,
            offerTitle: 'Développeur',
            offerType: 'STAGE',
            companyName: 'Alpha',
            appliedAt: '2026-12-28T10:00:00',
            status: 'SHORTLISTED',
          },
        ]),
      );
    fixture.detectChanges();
    expect(text(fixture)).toContain('Développeur');
    expect(text(fixture)).toContain('Alpha · Stage');
    expect(text(fixture)).toContain('28/12/2026');
    expect(text(fixture)).toContain('Présélectionnée');
  });
});
