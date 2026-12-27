import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { ApiSessionService } from '../../services/api-session.service';

describe('ParticipantDashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ApiSessionService, useValue: { role: 'PARTICIPANT' } },
      ],
    });
  });

  const pages = [
    ['/participant', 'app-participant-home'],
    ['/participant/offres', 'app-offers-section'],
    ['/participant/candidatures', 'app-applications-section'],
  ];

  it('affiche le profil sur le tableau de bord', async () => {
    const harness = await RouterTestingHarness.create('/participant');

    expect(harness.routeNativeElement!.querySelector('app-profile-section')).not.toBeNull();
  });

  for (const [url, selector] of pages) {
    it(`affiche uniquement ${selector} sur ${url}`, async () => {
      const harness = await RouterTestingHarness.create(url);
      const element = harness.routeNativeElement!;

      expect(element.querySelector(selector)).not.toBeNull();
      for (const [, other] of pages.filter(([, s]) => s !== selector)) {
        expect(element.querySelector(other)).toBeNull();
      }
      const active = element.querySelectorAll('.nav-link.active');
      expect(active.length).toBe(1);
      expect(active[0].getAttribute('href')).toBe(url);
    });
  }
});
