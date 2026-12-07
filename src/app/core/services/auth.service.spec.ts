import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());

  /** A fresh service, as on a new page load (it reads the saved user when created). */
  function create(): AuthService {
    TestBed.resetTestingModule();
    return TestBed.inject(AuthService);
  }

  it('starts logged out', () => {
    const auth = create();

    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.user()).toBeNull();
  });

  it('logs in with a trimmed name and remembers it after a reload', () => {
    create().login('  Ana  ');

    const reloaded = create();
    expect(reloaded.isLoggedIn()).toBe(true);
    expect(reloaded.user()).toEqual({ name: 'Ana' });
  });

  it('changes the name only when logged in', () => {
    const auth = create();

    auth.updateName('Ghost');
    expect(auth.user()).toBeNull();

    auth.login('Ana');
    auth.updateName(' Ana B ');
    expect(auth.user()).toEqual({ name: 'Ana B' });
  });

  it('logs out and forgets the user', () => {
    create().login('Ana');
    create().logout();

    expect(create().isLoggedIn()).toBe(false);
  });
});
