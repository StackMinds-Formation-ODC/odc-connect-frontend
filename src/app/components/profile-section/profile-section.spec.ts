import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { ApiSessionService } from '../../services/api-session.service';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { ProfileSection } from './profile-section';

const me = `${API_URL}/participants/me`;

const dto = {
  firstName: 'Awa',
  lastName: 'Sana',
  phone: '70112233',
  email: 'awa@example.invalid',
  completionScore: 40,
};

describe('ProfileSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ApiSessionService, useValue: { role: 'PARTICIPANT' } },
      ],
    });
  });

  it('enregistre le profil d’un compte réel', async () => {
    TestBed.inject(ParticipantProfileService).load().subscribe();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(me).flush(dto);
    const fixture = TestBed.createComponent(ProfileSection);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    element.querySelector<HTMLButtonElement>('#profile .edit-profile-button')!.click();
    await fixture.whenStable();
    const job = element.querySelector<HTMLInputElement>('#editJob')!;
    job.value = 'Développeuse';
    job.dispatchEvent(new Event('input'));
    const box = (value: string) => element.querySelector<HTMLInputElement>(`[value="${value}"]`)!;
    for (const value of ['SPORT', 'CINEMA', 'COOKING']) {
      box(value).click();
      await fixture.whenStable();
    }
    expect(element.querySelectorAll('.interests input').length).toBe(15);
    expect(box('MUSIC').disabled).toBe(true);
    expect(box('SPORT').disabled).toBe(false);
    element.querySelector<HTMLInputElement>('app-privacy-notice input')!.click();
    element.querySelector('#profileForm')!.dispatchEvent(new Event('submit'));

    const request = http.expectOne({ method: 'PUT', url: me });
    expect(request.request.body.centerOfInterest).toEqual(['SPORT', 'CINEMA', 'COOKING']);
    expect(request.request.body.job).toBe('Développeuse');
    expect(request.request.body.firstName).toBe('Awa');
    request.flush({ ...dto, job: 'Développeuse' });
    await fixture.whenStable();
    expect(element.querySelector('.profile-photo-display')!.textContent).toContain('Développeuse');
  });
});
