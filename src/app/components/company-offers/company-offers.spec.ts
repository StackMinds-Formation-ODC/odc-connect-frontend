import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { DialogService } from '../../services/dialog.service';
import { COMPANY_OFFERS } from '../../services/offers-api.service';
import { CompanyOffers } from './company-offers';

const page = (content: object[]) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
});

describe('CompanyOffers', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(CompanyOffers);
    await fixture.whenStable();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((request) => request.url === COMPANY_OFFERS).flush(page([]));
    http
      .expectOne(`${COMPANY_OFFERS}/stats`)
      .flush({ total: 0, published: 0, pending: 0, rejected: 0 });
    http
      .expectOne((request) => request.url === `${API_URL}/skills`)
      .flush(
        page([
          { name: 'Java', category: 'Développement' },
          { name: 'Saisie libre', category: null },
        ]),
      );
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector<HTMLButtonElement>('.btn-primary')!.click();
    await fixture.whenStable();

    const fill = (name: string, value: string) => {
      const field = element.querySelector<HTMLInputElement>(`[formControlName=${name}]`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };
    const submit = () => element.querySelector('form')!.dispatchEvent(new Event('submit'));
    return { fixture, element, http, fill, submit };
  };

  it('propose les seules compétences du référentiel et envoie celles cochées', async () => {
    const { element, http, fill, submit } = await setup();
    expect(element.textContent).not.toContain('Saisie libre');

    fill('title', 'Développeur');
    fill('city', 'Ouagadougou');
    fill('deadline', '2099-01-01');
    fill('description', 'Poste');
    element.querySelector<HTMLInputElement>('.skill-option input')!.click();
    submit();

    const request = http.expectOne({ method: 'POST', url: COMPANY_OFFERS });
    expect(request.request.body.skills).toEqual(['Java']);
  });

  it('nomme les champs qui manquent', async () => {
    const { http, fill, submit } = await setup();
    fill('title', 'Développeur');
    fill('city', 'Ouagadougou');
    fill('description', 'Poste');
    submit();

    http.expectNone({ method: 'POST', url: COMPANY_OFFERS });
    expect(TestBed.inject(DialogService).current()?.message).toBe(
      'Veuillez renseigner la date limite.',
    );
  });
});
