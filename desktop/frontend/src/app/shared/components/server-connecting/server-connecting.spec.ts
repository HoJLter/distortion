import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthService } from '../../services/auth/auth.service';
import { ServersManager } from '../../services/managers/servers-manager';
import { ServerConnecting } from './server-connecting';

function setup() {
    const currentServer = signal({ domain: 'first.example', port: 443 });
    const connectionFailed = signal(false);
    const navigate = vi.fn();
    const requests: Subject<boolean>[] = [];
    const restoreSession = () => {
        connectionFailed.set(false);
        const request = new Subject<boolean>();
        requests.push(request);
        return request;
    };
    TestBed.configureTestingModule({
        providers: [
            { provide: Router, useValue: { navigate } },
            { provide: ServersManager, useValue: { currentServer } },
            { provide: AuthService, useValue: { currentUser: signal(null), connectionFailed, restoreSession } },
        ],
    });
    const fixture = TestBed.createComponent(ServerConnecting);
    fixture.detectChanges();
    return { fixture, currentServer, connectionFailed, navigate, requests };
}

it('ignores a late response from the previous server', () => {
    const { fixture, currentServer, requests, navigate } = setup();
    currentServer.set({ domain: 'second.example', port: 443 });
    fixture.detectChanges();
    requests[0].next(true);
    expect(navigate).not.toHaveBeenCalled();
    requests[1].next(false);
    expect(navigate).toHaveBeenCalledWith(['/auth/login'], { replaceUrl: true });
});

it('offers a retry after connection failure and opens the server on success', () => {
    const { fixture, connectionFailed, requests, navigate } = setup();
    connectionFailed.set(true);
    requests[0].next(false);
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    requests[1].next(true);
    expect(navigate).toHaveBeenCalledWith(['/server'], { replaceUrl: true });
});
