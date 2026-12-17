import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../shared/services/auth/auth.service';
import {Router, RouterLink} from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginRequest, RegisterRequest } from '../../shared/data/dto-models/auth.models';

@Component({
    imports: [ReactiveFormsModule, RouterLink],
    selector: 'login-form',
    styleUrl: './login-form.css',
    templateUrl: './login-form.html',
})
export class LoginForm {
    authService: AuthService = inject(AuthService);
    router = inject(Router);

    form = new FormGroup({
        username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    });

    readonly errorMessage = signal('');

    onSubmit() {
        this.errorMessage.set('');
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const data: LoginRequest = this.form.getRawValue();

        this.authService.login(data).subscribe({
            next: () => this.router.navigate(['/server']),
            error: (err) => {
                if (err.status === 0) {
                    this.errorMessage.set('Unable to connect to the server.');
                } else if (err.status === 401 && err.url?.endsWith('/auth/login')) {
                    this.errorMessage.set('Invalid username or password.');
                } else if (err.status === 403) {
                    this.errorMessage.set('You are banned from this server.');
                } else {
                    this.errorMessage.set('Unable to log in. Please try again.');
                }
            },
        });
    }
}
