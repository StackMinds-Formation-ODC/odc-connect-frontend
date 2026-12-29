import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../services/api';
import { RegisterProfile } from './register-profile';
import { DialogService } from '../../services/dialog.service';

const valid: Record<string, string> = {
  firstName: 'Awa',
  lastName: 'Sana',
  email: 'awa@example.invalid',
  bio: '',
  password: 'motdepasse1',
  confirmPassword: 'motdepasse1',
};

describe('RegisterProfile', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.setItem(
      'odcRegistration',
      JSON.stringify({ phone: '70112233', verificationToken: 'preuve' }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  const setup = async (values: Record<string, string>, consent = true) => {
    const fixture = TestBed.createComponent(RegisterProfile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    for (const [id, value] of Object.entries(values)) {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    if (consent) element.querySelector<HTMLInputElement>('app-privacy-notice input')!.click();
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return { fixture, element, http: TestBed.inject(HttpTestingController) };
  };

  it('refuse deux mots de passe différents sans appeler l’API', async () => {
    const { element, http } = await setup({ ...valid, confirmPassword: 'autrechose1' });

    http.expectNone(`${API_URL}/registrations`);
    expect(TestBed.inject(DialogService).current()?.message).toContain('ne correspondent pas');
  });

  it('ne crée pas le compte sans la case de confidentialité', async () => {
    const { http } = await setup(valid, false);

    http.expectNone(`${API_URL}/registrations`);
    expect(TestBed.inject(DialogService).current()?.message).toContain('confidentialité');
  });

  it('crée le compte avec le numéro vérifié', async () => {
    const { fixture, element, http } = await setup(valid);

    const request = http.expectOne(`${API_URL}/registrations`);
    expect(request.request.body).toEqual({
      verificationToken: 'preuve',
      participant: {
        firstName: 'Awa',
        lastName: 'Sana',
        email: 'awa@example.invalid',
        bio: '',
        password: 'motdepasse1',
        phone: '70112233',
      },
    });
    request.flush({});
    await fixture.whenStable();

    expect(element.textContent).toContain('Connecte-toi avec ton numéro');
    expect(sessionStorage.getItem('odcRegistration')).toBeNull();
  });
});
