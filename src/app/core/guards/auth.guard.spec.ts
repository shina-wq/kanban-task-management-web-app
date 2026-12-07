import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard, guestGuard } from './auth.guard';

describe('auth guards', () => {
  const isLoggedIn = signal(false);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { isLoggedIn } }],
    });
  });

  /** Runs a guard for `url`: returns true, or the URL it redirects to. */
  function run(guard: CanActivateFn, url: string): true | string {
    const result = TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );
    return result === true ? true : String(result);
  }

  describe('authGuard', () => {
    it('lets a logged-in user in', () => {
      isLoggedIn.set(true);

      expect(run(authGuard, '/boards/b1')).toBe(true);
    });

    it('sends a logged-out user to /login, remembering where they were going', () => {
      isLoggedIn.set(false);

      expect(run(authGuard, '/boards/b1')).toBe('/login?returnUrl=%2Fboards%2Fb1');
    });
  });

  describe('guestGuard', () => {
    it('shows /login to a logged-out user', () => {
      isLoggedIn.set(false);

      expect(run(guestGuard, '/login')).toBe(true);
    });

    it('sends a logged-in user to their boards', () => {
      isLoggedIn.set(true);

      expect(run(guestGuard, '/login')).toBe('/boards');
    });
  });
});
