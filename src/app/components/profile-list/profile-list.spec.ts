import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PROFILE_LISTS } from '../../data/profile-lists';
import { API_URL } from '../../services/api';
import { ProfileList } from './profile-list';
import { DialogService } from '../../services/dialog.service';

const url = `${API_URL}/participants/me/experiences`;

describe('ProfileList', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  const setup = async (items: object[]) => {
    const fixture = TestBed.createComponent(ProfileList);
    fixture.componentRef.setInput(
      'config',
      PROFILE_LISTS.find((list) => list.resource === 'experiences'),
    );
    await fixture.whenStable();
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne((request) => request.url === url)
      .flush({ content: items, page: 0, size: 20, totalElements: items.length, totalPages: 1 });
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    return { fixture, element, http };
  };

  const fill = (element: HTMLElement, name: string, value: string) => {
    const input = element.querySelector<HTMLInputElement>(`#experiences-${name}`)!;
    input.value = value;
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
  };

  it('envoie une nouvelle expérience, le mois devenant une date', async () => {
    const { fixture, element, http } = await setup([]);
    element.querySelector<HTMLButtonElement>('.add-item')!.click();
    await fixture.whenStable();

    fill(element, 'type', 'INTERNSHIP');
    fill(element, 'title', 'Stage');
    fill(element, 'startDate', '2026-08');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));

    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({
      type: 'INTERNSHIP',
      title: 'Stage',
      organization: null,
      location: null,
      startDate: '2026-08-01',
      endDate: null,
      description: null,
    });
  });

  it('n’envoie rien tant qu’un champ obligatoire manque', async () => {
    const { fixture, element, http } = await setup([]);
    element.querySelector<HTMLButtonElement>('.add-item')!.click();
    await fixture.whenStable();
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    http.expectNone({ method: 'POST', url });
    expect(TestBed.inject(DialogService).current()?.message).toContain('astérisque');
  });

  it('retire un élément après confirmation', async () => {
    vi.spyOn(TestBed.inject(DialogService), 'confirm').mockResolvedValue(true);
    const { fixture, element, http } = await setup([{ id: 7, type: 'JOB', title: 'Consultant' }]);

    element.querySelector<HTMLButtonElement>('[aria-label="Retirer Consultant"]')!.click();
    await fixture.whenStable();

    http.expectOne({ method: 'DELETE', url: `${url}/7` });
  });
});
