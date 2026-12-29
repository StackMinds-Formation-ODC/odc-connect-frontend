import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { percent } from '../../utils/percent';
import { toCsv } from '../../utils/statistics-report';
import { ticks } from '../line-chart/line-chart';
import { AdminStatistics } from './admin-statistics';

describe('AdminStatistics', () => {
  it('compare le vivier aux inscrits et suit les candidatures', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AdminStatistics);
    TestBed.inject(HttpTestingController)
      .expectOne(`${API_URL}/statistics`)
      .flush({
        participants: {
          vivier: 1000,
          registered: 25,
          eligible: 10,
          applied: 3,
          accepted: 1,
          total: 25,
          revoked: 0,
        },
        companies: { total: 13, active: 12, recruiting: 1 },
        interviews: 0,
        applicationsByStatus: [
          { key: 'SENT', value: 2 },
          { key: 'APPROVED', value: 1 },
        ],
        applicationsByMonth: [{ key: '2026-12', value: 3 }],
        registrationsByMonth: [{ key: '2026-12', value: 0 }],
        completion: [{ key: '50-74', value: 10 }],
        offersByStatus: [{ key: 'PUBLISHED', value: 1 }],
        offersByType: [{ key: 'CDI', value: 1 }],
        topOffers: [{ title: 'Designer', companyName: 'Aiobi', applications: 3 }],
        participantSkills: [],
        offerSkills: [{ key: 'Figma', value: 1 }],
      });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('2,5 %');
    expect(text).toContain('975');
    expect(text).toContain('Acceptée');
    expect(text).toContain('Designer · Aiobi');
    expect(text).toContain('décembre 2026');
    expect(text).toContain('Figma');
    expect(text).toContain('Exporter le bilan en PDF');
  });

  it('calcule des pourcentages et des graduations lisibles', () => {
    expect(percent(0, 0)).toBe('0 %');
    expect(percent(250, 1000)).toBe('25 %');
    expect(ticks(3)).toEqual([0, 1, 2, 3]);
    expect(ticks(23)).toEqual([0, 10, 20, 30]);
  });

  it('exporte le bilan en CSV sans laisser passer de formule', () => {
    const csv = toCsv([
      ['Offre', 'Candidatures'],
      ['=HYPERLINK("x")', 3],
      ['Chef; adjoint', -1],
    ]);
    expect(csv).toBe('\uFEFFOffre;Candidatures\r\n"\'=HYPERLINK(""x"")";3\r\n"Chef; adjoint";-1');
  });
});
