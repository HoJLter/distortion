import { inject, Service } from '@angular/core';
import { HttpClient, HttpResponse} from '@angular/common/http';
import {
    GetMessageResponse,
    PostMessageRequest,
} from '../../data/dto-models/message.models';
import { Observable } from 'rxjs';
import {
    CreateChannelRequest,
    CreateChannelResponse,
    GetChannelResponse,
    RenameChannelRequest,
} from '../../data/dto-models/channel.models';
import {GetUserResponse} from "../../data/dto-models/user.models";
import { LoginRequest, RegisterRequest } from '../../data/dto-models/auth.models';
import {
    GetServerSettingsResponse,
    UpdateServerSettingsRequest,
} from '../../data/dto-models/settings.dto';


@Service()
export class ApiService {
    private httpClient = inject(HttpClient);

    //private serverIP: string = 'localhost:21530';
    private serverIP: string = '';

    renameServer(data: UpdateServerSettingsRequest): Observable<void> {
        return this.httpClient.patch<void>(`${this.serverIP}/api/settings`, data);
    }

    getServerSettings(): Observable<GetServerSettingsResponse> {
        return this.httpClient.get<GetServerSettingsResponse>(`${this.serverIP}/api/settings`);
    }

    me(): Observable<GetUserResponse> {
        console.log('me db called');
        return this.httpClient.get<GetUserResponse>(`${this.serverIP}/api/auth/me`, {});
    }

    login(request: LoginRequest): Observable<Object> {
        console.log('login api called');
        return this.httpClient.post(`${this.serverIP}/api/auth/login`, request);
    }

    logout(): Observable<Object> {
        console.log('logout api called');
        return this.httpClient.post(`${this.serverIP}/api/auth/logout`, {});
    }

    register(request: RegisterRequest): Observable<Object> {
        console.log('request api called');
        return this.httpClient.post(`${this.serverIP}/api/auth/register`, request);
    }

    banUser(uid: string): Observable<void> {
        console.log('banUser db called');
        return this.httpClient.post<void>(`${this.serverIP}/api/users/${uid}/ban`, {});
    }

    pardonUser(uid: string): Observable<void> {
        console.log('pardonUser db called');
        return this.httpClient.delete<void>(`${this.serverIP}/api/users/${uid}/ban`);
    }

    getMessages(
        channelUID: string,
        offset: number,
        limit: number,
    ): Observable<GetMessageResponse[]> {
        console.log('getMessages called');
        return this.httpClient.get<GetMessageResponse[]>(
            `${this.serverIP}/api/channels/${channelUID}/messages?offset=${offset}&limit=${limit}`,
        );
    }

    createChannel(body: CreateChannelRequest): Observable<CreateChannelResponse> {
        console.log('createChannel called');
        return this.httpClient.post<CreateChannelResponse>(
            `${this.serverIP}/api/channels`,
            JSON.stringify(body),
        );
    }

    deleteChannel(channelUID: string): Observable<void> {
        console.log('deleteChannel called');
        return this.httpClient.delete<void>(`${this.serverIP}/api/channels/${channelUID}`);
    }

    getChannels(): Observable<GetChannelResponse[]> {
        console.log('getChannels called');
        return this.httpClient.get<GetChannelResponse[]>(`${this.serverIP}/api/channels`);
    }

    renameChannel(channelUID: string, request: RenameChannelRequest): Observable<void> {
        console.log('renameChannel called');
        return this.httpClient.patch<void>(`${this.serverIP}/api/channels/${channelUID}`, request);
    }

    getUsers(): Observable<GetUserResponse[]> {
        console.log('getUsers');
        return this.httpClient.get<GetUserResponse[]>(`${this.serverIP}/api/users`);
    }
}
