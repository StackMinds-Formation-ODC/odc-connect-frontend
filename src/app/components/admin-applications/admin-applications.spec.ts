import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { AdminApplications } from './admin-applications';

const application = {
  id: 1,
  participantName: 'Awa Sana',
  phone: '70112233',
  email: 'awa@example.invalid',
  offerTitle: 'Développeur',
  offerType: 'CDI',
  companyName: 'Demo',
  appliedAt: '2026-09-04T09:00:00',
  status: 'SHORTLISTED',
  coverLetter: null,
};

describe('AdminApplications', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('liste les candidatures et filtre par statut auprès de l’API', () => {
    const fixture = TestBed.createComponent(AdminApplications);
    const request = (status: string | null) =>
      TestBed.inject(HttpTestingController).expectOne(
        (r) =>
          r.url === `${API_URL}/applications` &&
          r.params.get('page') === '0' &&
          r.params.get('status') === status,
      );
    request(null).flush({ content: [application], page: 0, totalPages: 1, totalElements: 1 });
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('tbody')?.textContent).toContain('Awa Sana');
    expect(page.querySelector('.status')?.textContent?.trim()).toBe('Présélectionnée');

    const select = page.querySelector('select')!;
    select.value = 'REJECTED';
    select.dispatchEvent(new Event('change'));
    request('REJECTED').flush({ content: [], page: 0, totalPages: 0, totalElements: 0 });
    fixture.detectChanges();
    expect(page.querySelector('.empty-state p')?.textContent).toBe('Aucune candidature.');
  });
});
