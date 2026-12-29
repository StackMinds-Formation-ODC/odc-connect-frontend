import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../../services/api';
import { DialogService } from '../../services/dialog.service';
import { AccountClosure } from './account-closure';

describe('AccountClosure', () => {
  afterEach(() => sessionStorage.clear());

  it("résilie le compte après confirmation et ramène à la connexion de l'entreprise", async () => {
    sessionStorage.setItem(
      'odcSession',
      JSON.stringify({ token: 't', role: 'RECRUITER', expiresAt: Date.now() + 60_000 }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    vi.spyOn(TestBed.inject(DialogService), 'confirm').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AccountClosure);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const input = element.querySelector('input')!;
    input.value = 'motdepasse1';
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const request = TestBed.inject(HttpTestingController).expectOne(
      `${API_URL}/recruiters/me/closure`,
    );
    expect(request.request.body).toEqual({ password: 'motdepasse1' });
    request.flush(null);
    expect(sessionStorage.getItem('odcSession')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/entreprise/connexion');
  });
});
