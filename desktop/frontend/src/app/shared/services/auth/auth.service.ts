import { computed, inject, Service, signal } from '@angular/core';
import { UserModel } from '../../data/models/user.models';
import { catchError, map, Observable, of, switchMap, tap } from 'rxjs';
import {ApiService} from "../transport/api.service";
import { LoginRequest, RegisterRequest } from '../../data/dto-models/auth.models';
import {GetUserResponse} from '../../data/dto-models/user.models';

@Service()
export class AuthService {
    apiService = inject(ApiService);
    public readonly currentUser = signal<UserModel | null>(null);

    readonly connectionFailed = signal(false);

    public restoreSession(): Observable<boolean> {
        this.connectionFailed.set(false);
        return this.updateCurrentUser().pipe(
            map(() => true),
            catchError((error) => {
                this.connectionFailed.set(error.status !== 401);
                this.currentUser.set(null);
                return of(false);
            }),
        );
    }

    updateCurrentUser(): Observable<UserModel> {
        return this.apiService.me().pipe(
            map((data) => ({
                uid: data.user_uid,
                username: data.username,
                isBanned: data.is_banned,
                role: data.role,
            })),
            tap((user) => this.currentUser.set(user)),
        );
    }

    public readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');
    public isAuthenticated = computed(() => this.currentUser() != null);

    public me(): Observable<GetUserResponse> {
        return this.apiService.me();
    }

    public register(data: RegisterRequest): Observable<boolean> {
        return this.apiService.register(data).pipe(
            switchMap(() => this.updateCurrentUser()),
            map(() => true),
        );
    }

    public login(data: LoginRequest): Observable<boolean> {
        return this.apiService.login(data).pipe(
            switchMap(() => this.updateCurrentUser()),
            map(() => true),
        );
    }

    public logout(): Observable<boolean> {
        return this.apiService.logout().pipe(
            tap(() => this.currentUser.set(null)),
            map(() => true),
        );
    }
}
