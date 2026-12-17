import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PlatformService } from '../data-owners/platform-service';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

it.each([
    { isElectron: false, failed: true, expected: '/auth/login' },
    { isElectron: true, failed: true, expected: '/connecting' },
    { isElectron: true, failed: false, expected: '/auth/login' },
])('redirects a signed-out user to $expected (Electron=$isElectron, failed=$failed)', ({
    isElectron, failed, expected,
}) => {
    TestBed.configureTestingModule({
        providers: [
            { provide: PlatformService, useValue: { isElectron } },
            { provide: AuthService, useValue: { isAuthenticated: () => false, connectionFailed: () => failed } },
        ],
    });
    const router = TestBed.inject(Router);
    const state = router.routerState.snapshot;
    const result = TestBed.runInInjectionContext(() => authGuard(state.root, state));
    expect(result.toString()).toBe(expected);
});
