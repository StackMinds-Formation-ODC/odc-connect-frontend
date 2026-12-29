import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../../services/api';
import { Register } from './register';
import { DialogService } from '../../services/dialog.service';

describe('Register', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  const setup = async (phone: string) => {
    const fixture = TestBed.createComponent(Register);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    input.value = phone;
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLInputElement>('app-privacy-notice input')!.click();
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return { fixture, element, http: TestBed.inject(HttpTestingController) };
  };

  it('n’appelle pas l’API pour un numéro mal formé', async () => {
    const { element, http } = await setup('12ab');

    http.expectNone(`${API_URL}/registrations/otp`);
    expect(TestBed.inject(DialogService).current()?.message).toContain(
      'numéro de téléphone valide',
    );
  });

  it('bloque un numéro absent du vivier', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const { fixture, element, http } = await setup('70 11 22 33');

    http
      .expectOne(`${API_URL}/registrations/otp`)
      .flush(
        { message: 'Ce numéro ne figure pas dans le vivier ODC' },
        { status: 422, statusText: 'Unprocessable Content' },
      );
    await fixture.whenStable();

    expect(TestBed.inject(DialogService).current()?.message).toContain('vivier');
    expect(navigate).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('odcRegistration')).toBeNull();
  });

  it('affiche la saisie du code sur la même page quand le numéro est accepté', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const { fixture, element, http } = await setup('+226 70 11 22 33');

    const request = http.expectOne(`${API_URL}/registrations/otp`);
    expect(request.request.body).toEqual({ phone: '+22670112233' });
    request.flush({ phone: '70112233', expiresInSeconds: 600 });
    await fixture.whenStable();

    expect(element.querySelector('#otpCode')).toBeTruthy();
    expect(element.querySelector('#phone')).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('revient au code déjà envoyé sans en redemander un pour le même numéro', async () => {
    const { fixture, element, http } = await setup('70 11 22 33');
    http
      .expectOne(`${API_URL}/registrations/otp`)
      .flush({ phone: '70112233', expiresInSeconds: 600 });
    await fixture.whenStable();

    element.querySelector<HTMLAnchorElement>('.back-link')!.click();
    await fixture.whenStable();
    const input = element.querySelector<HTMLInputElement>('#phone')!;
    input.value = '+226 70 11 22 33';
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    http.expectNone(`${API_URL}/registrations/otp`);
    expect(element.querySelector('#otpCode')).toBeTruthy();
  });
});
