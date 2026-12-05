import { inject, Service, signal, Signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserModel } from '../../data/models/user.models';
import { ApiService } from '../transport/api-service';
import { map } from 'rxjs';
import { mapUser } from '../../data/mappers';

@Service()
export class MembersService {
    private dbApi = inject(ApiService);

    public users: WritableSignal<UserModel[]> = signal<UserModel[]>([]);

    constructor() {
        this.dbApi.getUsers().pipe(
            map((users) => users.filter(user => !user.is_banned)),
            map(usr => usr.map(mapUser)),
        ).subscribe((newUsers) => {
            this.users.update((users) => [...users, ...newUsers])
        });
    }
}
