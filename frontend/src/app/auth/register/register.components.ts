import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  email,
  form,
  FormField,
  maxLength,
  minLength,
  pattern,
  required,
  submit,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, switchMap } from 'rxjs';
import { AuthSessionService } from '../auth-session.service';

@Component({
  selector: 'app-register',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../auth-form.scss',
  templateUrl: './register.components.html',
})
export class RegisterComponent {
  protected readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly details = signal({ fullName: '', email: '', password: '' });

  protected readonly registrationForm = form(this.details, (path) => {
    required(path.fullName, { message: 'Enter your full name.' });
    pattern(path.fullName, /\S/, { message: 'Enter your full name.' });
    maxLength(path.fullName, 120, { message: 'Use at most 120 characters for your name.' });
    required(path.email, { message: 'Enter your email address.' });
    email(path.email, { message: 'Enter a valid email address.' });
    maxLength(path.email, 254, { message: 'Use at most 254 characters for your email address.' });
    required(path.password, { message: 'Enter a password.' });
    pattern(path.password, /[\p{P}\p{S}]/u, {
      message: 'Include at least one special character (for example, !, @, #, or $).',
    });
    minLength(path.password, 10, { message: 'Use at least 10 characters.' });
    maxLength(path.password, 128, { message: 'Use at most 128 characters.' });
  });
  protected readonly passwordVisible = signal(false);
  protected readonly errorMessage = signal('');

  protected async register(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (this.session.needsReload() || this.registrationForm().submitting()) {
      return;
    }

    this.errorMessage.set('');
    await submit(this.registrationForm, async () => {
      const { fullName, email, password } = this.details();
      try {
        await firstValueFrom(
          this.session.register({ fullName: fullName.trim(), email: email.trim(), password }).pipe(
            switchMap(() => this.router.navigateByUrl('/login', { replaceUrl: true })),
            takeUntilDestroyed(this.destroyRef),
          ),
          { defaultValue: false },
        );
      } catch (error: unknown) {
        if (error instanceof HttpErrorResponse && error.status === 409) {
          this.errorMessage.set('An account with this email already exists.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.errorMessage.set('Could not reach Workspace. Check your connection and try again.');
        } else {
          this.errorMessage.set('Could not create your account. Please try again.');
        }
      }
    });
  }
}
