import { computed, inject, Service, signal, Signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserModel } from '../../data/models/user.models';
import { ApiService } from '../transport/api.service';
import { map, Observable, tap } from 'rxjs';
import { mapUser } from '../../data/mappers';

@Service()
export class UsersService {
    private dbApi = inject(ApiService);

    users = signal<UserModel[]>([])

    updateUsers(): Observable<UserModel[]> {
        return this.dbApi.getUsers().pipe(
            map((users) => users.map(mapUser)),
            tap((users) => this.users.set(users)),
        );
    }

    banUser(uid: string): Observable<void> {
        return this.dbApi.banUser(uid).pipe(tap(() => this.setBanned(uid, true)));
    }

    pardonUser(uid: string): Observable<void> {
        return this.dbApi.pardonUser(uid).pipe(tap(() => this.setBanned(uid, false)));
    }

    private setBanned(uid: string, isBanned: boolean): void {
        this.users.update((users) =>
            users.map((user) => (user.uid === uid ? { ...user, isBanned } : user)),
        );
    }
}
