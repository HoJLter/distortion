import { Component, inject } from '@angular/core';
import { AuthService } from '../../shared/services/auth/auth.service';
import {Router, RouterLink} from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginRequest, RegisterRequest } from '../../shared/data/dto-models/auth.models';

@Component({
    imports: [ReactiveFormsModule, RouterLink],
    selector: 'join-server-form',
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

    onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const data: LoginRequest = this.form.getRawValue();

        this.authService.login(data).subscribe({
            next: (res) => {
                if (res) {
                    this.router.navigate(['/server']);
                } else {
                    alert('error while logging in');
                }
            },
        });
    }
}
