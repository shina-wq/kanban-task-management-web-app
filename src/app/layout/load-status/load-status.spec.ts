import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';
import { LoadStatus } from './load-status';

describe('LoadStatus', () => {
  let fixture: ComponentFixture<LoadStatus>;
  let element: HTMLElement;

  // Mocks: only what LoadStatus uses. Signals stand in for the services' state,
  // and jest.fn() records calls, so the component is tested without the store or HTTP.
  const auth = { isLoggedIn: signal(true) };
  const boardService = {
    loaded: signal(false),
    error: signal<string | null>(null),
    load: jest.fn(),
  };

  beforeEach(async () => {
    auth.isLoggedIn.set(true);
    boardService.loaded.set(false);
    boardService.error.set(null);
    boardService.load.mockClear();

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: BoardService, useValue: boardService },
      ],
    });
    fixture = TestBed.createComponent(LoadStatus);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  /** Changes the mocked service state, then lets the component re-render. */
  async function update(change: () => void): Promise<void> {
    change();
    await fixture.whenStable();
  }

  it('shows a loading message while boards load', () => {
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Loading boards…');
  });

  it('shows the error from the service when loading fails', async () => {
    await update(() => boardService.error.set("Can't reach the server."));

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      "Can't reach the server.",
    );
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('asks the service to load again when Try Again is clicked', async () => {
    await update(() => boardService.error.set('Failed'));

    element.querySelector('button')!.click();

    expect(boardService.load).toHaveBeenCalledTimes(1);
    expect(boardService.load).toHaveBeenCalledWith();
  });

  it('shows nothing once boards have loaded', async () => {
    await update(() => boardService.loaded.set(true));

    expect(element.textContent?.trim()).toBe('');
  });

  it('shows nothing when no one is logged in', async () => {
    await update(() => auth.isLoggedIn.set(false));

    expect(element.textContent?.trim()).toBe('');
    expect(boardService.load).not.toHaveBeenCalled();
  });
});
