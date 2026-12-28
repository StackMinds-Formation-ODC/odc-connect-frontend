import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../../services/api';
import { VerifyOtp } from './verify-otp';
import { DialogService } from '../../services/dialog.service';

const URL = `${API_URL}/registrations/otp/verification`;

describe('VerifyOtp', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  const setup = async (code: string, expiresAt = Date.now() + 600_000) => {
    sessionStorage.setItem(
      'odcRegistration',
      JSON.stringify({ phone: '70112233', sentAt: Date.now(), expiresAt }),
    );
    const fixture = TestBed.createComponent(VerifyOtp);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    input.value = code;
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return { fixture, element, http: TestBed.inject(HttpTestingController) };
  };

  it('ouvre le formulaire de profil quand le code est bon', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { http } = await setup('123456');

    const request = http.expectOne(URL);
    expect(request.request.body).toEqual({ phone: '70112233', code: '123456' });
    request.flush({ verificationToken: 'preuve' });

    expect(navigate).toHaveBeenCalledWith('/inscription/profil');
    expect(sessionStorage.getItem('odcRegistration')).toContain('preuve');
  });

  it('reste sur la page quand le code est refusé', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const { fixture, element, http } = await setup('000000');

    http
      .expectOne(URL)
      .flush(
        { message: 'Code incorrect. Tentative 1/3.' },
        { status: 422, statusText: 'Unprocessable Content' },
      );
    await fixture.whenStable();

    expect(TestBed.inject(DialogService).current()?.message).toContain('Code incorrect');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('désactive la vérification d’un code expiré', async () => {
    const { element } = await setup('', Date.now() - 1);

    expect(element.textContent).toContain('Code expiré');
    expect(element.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
  });
});
