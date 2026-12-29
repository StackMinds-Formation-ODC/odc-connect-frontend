import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { AdminDashboard } from './admin-dashboard';

const dto = (id: number, status: string) => ({
  id,
  firstName: 'Awa',
  lastName: `Sana ${id}`,
  phone: '70112233',
  createdAt: '2026-09-04T09:00:00',
  status,
});

describe('AdminDashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => vi.useRealTimers());

  const listRequest = (page: number, search: string) =>
    TestBed.inject(HttpTestingController).expectOne(
      (request) =>
        request.url === `${API_URL}/participants` &&
        request.params.get('page') === String(page) &&
        request.params.get('size') === '20' &&
        request.params.get('search') === search,
    );

  const open = (content: unknown[], totalPages: number) => {
    const fixture = TestBed.createComponent(AdminDashboard);
    listRequest(0, '').flush({ content, page: 0, totalPages });
    TestBed.inject(HttpTestingController)
      .expectOne(`${API_URL}/participants/stats`)
      .flush({ total: 45, active: 43, revoked: 2 });
    TestBed.inject(HttpTestingController)
      .expectOne(`${API_URL}/statistics`)
      .flush({ participants: { vivier: 1008, registered: 45 } });
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const text = (selector: string) =>
      Array.from(page.querySelectorAll(selector), (e) => e.textContent?.trim());
    return { fixture, page, text };
  };

  it('propose Détail avec Révoquer, ou Rétablir pour un accès révoqué, sans colonne de statut', () => {
    const { text } = open([dto(1, 'APPROVED'), dto(2, 'SUSPENDED')], 1);

    expect(text('th')).toEqual(['Participant', 'Téléphone', "Date d'inscription", 'Actions']);
    expect(text('.action-buttons button')).toEqual(['Détail', 'Révoquer', 'Détail', 'Rétablir']);
    expect(text('.stat-card h3')).toEqual(['45', '43', '2', '1008']);
    expect(text('.stat-card small')).toContain('Inscrits : 45 · Pas encore : 963');
  });

  it('demande les pages à l’API et revient à la première à chaque recherche', () => {
    const { fixture, page, text } = open([dto(1, 'APPROVED')], 3);
    expect(text('app-pagination span')).toEqual(['Page 1 sur 3']);

    page.querySelector<HTMLButtonElement>('.next-page')!.click();
    listRequest(1, '').flush({ content: [dto(21, 'APPROVED')], page: 1, totalPages: 3 });
    fixture.detectChanges();
    expect(text('.participant-name')).toEqual(['Awa Sana 21']);
    expect(text('app-pagination span')).toEqual(['Page 2 sur 3']);

    vi.useFakeTimers();
    const search = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    for (const term of ['sa', 'sana 4']) {
      search.value = term;
      search.dispatchEvent(new Event('input'));
    }
    vi.advanceTimersByTime(300);
    listRequest(0, 'sana 4').flush({ content: [], page: 0, totalPages: 0 });
    fixture.detectChanges();
    expect(text('app-pagination span')).toEqual(['Page 1 sur 1']);
    expect(text('.empty-state p')).toEqual(['Aucun participant trouvé.']);
  });
});
