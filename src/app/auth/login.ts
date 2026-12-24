import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    identifier: '',
    password: '',
    remember: false,
  });

  protected submit(): void {
    const { identifier, password, remember } = this.form.getRawValue();
    if (!identifier.trim() || !password) {
      alert('Veuillez remplir tous les champs.');
      return;
    }
    const error = this.auth.login(identifier.trim(), password, remember);
    if (error) alert(error);
    else void this.router.navigateByUrl('/participant');
  }
}
