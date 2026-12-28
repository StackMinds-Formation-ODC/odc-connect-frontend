import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { CandidatePage } from './candidate-page';

const profile = {
  application: {
    id: 7,
    offerId: 2,
    offerTitle: 'Développeur',
    firstName: 'Awa',
    lastName: 'Traoré',
    job: null,
    appliedAt: '2026-12-28T10:00:00',
    status: 'VIEWED' as const,
    interview: null,
  },
  coverLetter: 'Très motivée',
  contacts: {
    phone: '70000000',
    email: 'awa@example.com',
    city: null,
    whatsappPhone: null,
    githubUrl: null,
    linkedinUrl: null,
  },
  bio: null,
  centerOfInterest: [],
  hasPhoto: false,
  hasCv: true,
  background: { skills: [], experiences: [], formations: [], projects: [], languages: [] },
};

describe('CandidatePage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['id', '7']]) } } },
      ],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('affiche le profil et le CV dans la page', () => {
    // jsdom ne sait pas donner d'adresse à un fichier en mémoire.
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:cv');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(CandidatePage);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((r) => r.url.endsWith('/recruiters/me/applications/7')).flush(profile);
    http
      .expectOne((r) => r.url.endsWith('/applications/7/cv'))
      .flush(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('Awa Traoré');
    expect(page.textContent).toContain('Très motivée');
    expect(page.querySelector('iframe')?.getAttribute('src')).toBe('blob:cv#view=FitH&navpanes=0');

    const click = (label: string) =>
      [...page.querySelectorAll('button')]
        .find((button) => button.textContent.includes(label))!
        .click();
    click('Convoquer à un entretien');
    fixture.detectChanges();
    const type = (name: string, value: string) => {
      const field = page.querySelector<HTMLInputElement>(`[formcontrolname=${name}]`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };
    type('at', '2027-01-05T10:00');
    type('location', 'Siège ODC');
    click('Envoyer la convocation');
    const sent = http.expectOne((r) => r.url.endsWith('/applications/7/interview'));
    expect(sent.request.body).toEqual({
      at: '2027-01-05T10:00',
      location: 'Siège ODC',
      message: '',
    });
    sent.flush({
      ...profile.application,
      status: 'SHORTLISTED',
      interview: { at: '2027-01-05T10:00:00', location: 'Siège ODC', message: null },
    });
    fixture.detectChanges();
    expect(page.textContent).toContain('05/01/2027 à 10:00');
  });
});
