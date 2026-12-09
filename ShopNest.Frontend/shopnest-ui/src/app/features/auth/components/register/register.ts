import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  isLoading = false;

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register({
      name: this.registerForm.value.name!.trim(),
      email: this.registerForm.value.email!,
      password: this.registerForm.value.password!
    }).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.user.role.toLowerCase() === 'admin') {
          this.router.navigate(['/categories']);
        } else {
          this.router.navigate(['/customer/dashboard']);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message ?? 'Unable to register account.';
      }
    });
  }
}