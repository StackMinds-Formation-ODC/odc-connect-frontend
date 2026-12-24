import { TestBed } from '@angular/core/testing';
import { AccountStore } from './core/account-store';
import { AuthService } from './core/auth.service';
import { OtpService } from './core/otp.service';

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

  const approve = () => store.save({ ...store.account()!, status: 'approved' });

  it('refuse la connexion tant que le compte n’est pas validé', () => {
    auth.register(data);
    auth.confirmRegistration();
    expect(auth.login(data.phone, data.password, false)).toContain('attente');
    approve();
    expect(auth.login(data.phone, data.password, false)).toBeNull();
    expect(store.loggedIn).toBe(true);
  });

  it('bloque le compte après 5 mots de passe erronés', () => {
    auth.register(data);
    approve();
    for (let i = 0; i < 5; i++) auth.login(data.phone, 'faux', false);
    expect(auth.login(data.phone, data.password, false)).toContain('bloqué');
  });

  it('applique le nouveau mot de passe après réinitialisation', () => {
    auth.register(data);
    approve();
    auth.resetPassword(data.phone, 'nouveaupass2');
    expect(auth.login(data.phone, 'nouveaupass2', false)).toBeNull();
  });

  it('bloque le code après 3 saisies erronées', () => {
    const { code } = otp.issue('registration', data.phone);
    const wrong = code === '000000' ? '111111' : '000000';
    otp.verify('registration', wrong);
    otp.verify('registration', wrong);
    expect(otp.verify('registration', wrong).status).toBe('locked');
    expect(otp.verify('registration', code).status).toBe('locked');
    expect(otp.renew('registration')).toBeNull();
  });
});
