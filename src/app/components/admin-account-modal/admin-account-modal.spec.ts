import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AdminAccountService } from '../../services/admin-account.service';
import { API_URL } from '../../services/api';
import { AdminAccountModal } from './admin-account-modal';

describe('AdminAccountModal', () => {
  it('reprend les informations du compte et les enregistre sans les séparateurs', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const accounts = TestBed.inject(AdminAccountService);
    const account = { email: 'admin@example.invalid', phone: '00000000' };
    accounts.load().subscribe();
    http.expectOne(`${API_URL}/admins/me`).flush({ ...account, firstName: null, lastName: null });
    expect(accounts.name()).toBe('Administrateur');

    const fixture = TestBed.createComponent(AdminAccountModal);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const type = (name: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(`[formControlName="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    expect(element.querySelector<HTMLInputElement>('[formControlName="email"]')!.value).toBe(
      account.email,
    );
    type('firstName', ' Awa ');
    type('lastName', 'Sana');
    type('phone', '70 00 00 93');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));

    const save = http.expectOne(`${API_URL}/admins/me`);
    expect(save.request.body).toEqual({
      firstName: 'Awa',
      lastName: 'Sana',
      email: account.email,
      phone: '70000093',
    });
    save.flush(save.request.body);
    expect(accounts.name()).toBe('Awa Sana');
    expect(accounts.initials()).toBe('AS');
  });
});
