import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, switchMap } from 'rxjs';
import { AuthSessionService } from '../auth-session.service';

@Component({
  selector: 'app-login',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../auth-form.scss',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  protected readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly credentials = signal({ email: '', password: '' });

  protected readonly loginForm = form(this.credentials, (path) => {
    required(path.email, { message: 'Enter your email address.' });
    email(path.email, { message: 'Enter a valid email address.' });
    required(path.password, { message: 'Enter your password.' });
  });
  protected readonly passwordVisible = signal(false);
  protected readonly errorMessage = signal('');

  protected async signIn(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (this.session.needsReload() || this.loginForm().submitting()) {
      return;
    }

    this.errorMessage.set('');
    await submit(this.loginForm, async () => {
      const { email, password } = this.credentials();
      try {
        await firstValueFrom(
          this.session.login(email.trim(), password).pipe(
            switchMap(() => this.router.navigateByUrl('/dashboard', { replaceUrl: true })),
            takeUntilDestroyed(this.destroyRef),
          ),
          { defaultValue: false },
        );
      } catch (error: unknown) {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.errorMessage.set('Invalid email or password.');
        } else if (error instanceof HttpErrorResponse && error.status === 0) {
          this.errorMessage.set('Could not reach Workspace. Check your connection and try again.');
        } else {
          this.errorMessage.set('Could not sign in. Please try again.');
        }
      }
    });
  }
}
