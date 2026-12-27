import { TestBed } from '@angular/core/testing';
import { AccountStatus } from '../models/account.model';
import { AccountStore } from './account-store.service';
import { AuthService } from './auth.service';
import { OtpService } from './otp.service';

const data = {
  firstName: 'Awa',
  lastName: 'Sana',
  phone: '+226 70 11 22 33',
  email: '',
  password: 'motdepasse1',
};

describe('Règles de démonstration', () => {
  let auth: AuthService;
  let store: AccountStore;
  let otp: OtpService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    auth = TestBed.inject(AuthService);
    store = TestBed.inject(AccountStore);
    otp = TestBed.inject(OtpService);
  });

  const create = (status: AccountStatus) =>
    store.save({ ...data, role: 'participant', status, failedAttempts: 0, blockedUntil: 0 });
  const approve = () => create('approved');

  it('refuse la connexion tant que le compte n’est pas validé', () => {
    create('pending');
    expect(auth.login(data.phone, data.password, false)).toContain('attente');
    approve();
    expect(auth.login(data.phone, data.password, false)).toBeNull();
    expect(store.loggedIn).toBe(true);
  });

  it('bloque le compte après 5 mots de passe erronés', () => {
    approve();
    for (let i = 0; i < 5; i++) auth.login(data.phone, 'faux', false);
    expect(auth.login(data.phone, data.password, false)).toContain('bloqué');
  });

  it('applique le nouveau mot de passe après réinitialisation', () => {
    approve();
    auth.resetPassword(data.phone, 'nouveaupass2');
    expect(auth.login(data.phone, 'nouveaupass2', false)).toBeNull();
  });

  it('bloque le code après 3 saisies erronées', () => {
    const { code } = otp.issue('recovery', data.phone);
    const wrong = code === '000000' ? '111111' : '000000';
    otp.verify('recovery', wrong);
    otp.verify('recovery', wrong);
    expect(otp.verify('recovery', wrong).status).toBe('locked');
    expect(otp.verify('recovery', code).status).toBe('locked');
    expect(otp.renew('recovery')).toBeNull();
  });
});
