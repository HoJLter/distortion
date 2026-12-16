import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RegisterRequest } from '../../shared/data/dto-models/auth.models';
import { AuthService } from '../../shared/services/auth/auth.service';
import { authGuard } from '../../shared/services/auth/auth.guard';
import {Router, RouterLink} from '@angular/router';

@Component({
    imports: [ReactiveFormsModule, RouterLink],
    selector: 'register-form',
    styleUrl: './register-form.css',
    templateUrl: './register-form.html',
})
export class RegisterForm {
    authService: AuthService = inject(AuthService);
    router = inject(Router);

    form = new FormGroup({
        username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }, {
        validators: form => form.value.password === form.value.confirmPassword
            ? null : { passwordMismatch: true },
    });

    onSubmit() {
        const raw = this.form.getRawValue();
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const data: RegisterRequest = {
            username: raw.username,
            password: raw.password,
        };

        this.authService.register(data).subscribe({
            next: (res) => {
                if (res) {
                    this.router.navigate(['/server'])
                }
                else {
                    alert("error while registering user");
                }
            },
        })
    }
}
