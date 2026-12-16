import { Component, computed, effect, inject, Input } from '@angular/core';
import { MemberGroup } from './member-group/member-group';
import { UserGroupModel } from '../../shared/data/models/user.models';
import { UsersService } from '../../shared/services/data-owners/users-service';


@Component({
    imports: [MemberGroup],
    selector: 'server-members',
    styleUrl: './members-sidebar.css',
    templateUrl: './members-sidebar.html',
})
export class MembersSidebar {
    userService = inject(UsersService);

    groups = computed<UserGroupModel[]>(() => [
        {
            name: "Users",
            users: this.userService.users().filter((user) => !user.isBanned)
        }
    ])

}
