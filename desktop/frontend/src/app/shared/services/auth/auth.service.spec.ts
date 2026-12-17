import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { ApiService } from '../transport/api.service';
import { AuthService } from './auth.service';

describe('session handling', () => {
    const api = { me: vi.fn(), logout: vi.fn() };
    let auth: AuthService;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [AuthService, { provide: ApiService, useValue: api }] });
        auth = TestBed.inject(AuthService);
    });

    it.each([0, 500, 503])('allows retry after a failed session check (%i)', async status => {
        api.me.mockReturnValueOnce(throwError(() => ({ status })));
        expect(await firstValueFrom(auth.restoreSession())).toBe(false);
        expect(auth.connectionFailed()).toBe(true);

        api.me.mockReturnValueOnce(throwError(() => ({ status: 401 })));
        expect(await firstValueFrom(auth.restoreSession())).toBe(false);
        expect(auth.connectionFailed()).toBe(false);
    });

    it('keeps the active user when logout fails', async () => {
        api.me.mockReturnValueOnce(of({ user_uid: 'abc', username: 'test' }));
        await firstValueFrom(auth.restoreSession());
        api.logout.mockReturnValueOnce(throwError(() => new Error('offline')));
        await expect(firstValueFrom(auth.logout())).rejects.toThrow('offline');
        expect(auth.currentUser()?.uid).toBe('abc');
    });
});
