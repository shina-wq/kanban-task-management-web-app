import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes.guard';

describe('unsavedChangesGuard', () => {
  let confirm: jest.SpyInstance;

  beforeEach(() => (confirm = jest.spyOn(window, 'confirm')));
  afterEach(() => confirm.mockRestore());

  /** Runs the guard for a page that does or doesn't have unsaved changes. */
  function leave(hasChanges: boolean) {
    const page: HasUnsavedChanges = { hasUnsavedChanges: () => hasChanges };
    const route = {} as ActivatedRouteSnapshot;
    const state = {} as RouterStateSnapshot;
    return unsavedChangesGuard(page, route, state, state);
  }

  it('lets the user leave a form without changes, without asking', () => {
    expect(leave(false)).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('asks before leaving a form with changes, and follows the answer', () => {
    confirm.mockReturnValueOnce(true).mockReturnValueOnce(false);

    expect(leave(true)).toBe(true); // "OK": leave
    expect(leave(true)).toBe(false); // "Cancel": stay
    expect(confirm).toHaveBeenCalledWith('You have unsaved changes. Leave without saving?');
  });
});
