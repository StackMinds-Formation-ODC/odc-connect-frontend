import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OtpService } from '../../services/otp.service';
import { isPhone } from '../../utils/phone';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly otp = inject(OtpService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: '',
    confirmation: '',
  });

  protected submit(): void {
    const raw = this.form.getRawValue();
    const firstName = raw.firstName.trim();
    const lastName = raw.lastName.trim();
    const phone = raw.phone.trim();
    const email = raw.email.trim();
    const { password, confirmation } = raw;

    if (!firstName || !lastName || !phone || !password || !confirmation) {
      alert('Veuillez remplir les champs obligatoires.');
    } else if (!isPhone(phone)) {
      alert('Veuillez saisir un numéro de téléphone valide.');
    } else if (password.length < 8) {
      alert('Le mot de passe doit contenir au moins 8 caractères.');
    } else if (password !== confirmation) {
      alert('Les mots de passe ne correspondent pas.');
    } else if (!this.auth.register({ firstName, lastName, phone, email, password })) {
      alert('Un compte utilisant ces coordonnées existe déjà.');
    } else {
      this.otp.issue('registration', phone);
      void this.router.navigateByUrl('/verification');
    }
  }
}
