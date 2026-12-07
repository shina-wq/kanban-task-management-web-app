import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  GuardResult,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, firstValueFrom } from 'rxjs';
import { makeBoard, makeColumn, makeTask } from '../../../testing/test-data';
import { ToastService } from '../../core/services/toast.service';
import { BoardsState } from '../../core/store/boards/boards.reducer';
import { boardExistsGuard, boardHasColumnsGuard, taskExistsGuard } from './boards.guards';

/** Store state: board b1 has a column with task t1; board b2 has no columns. */
function stateWith(loaded: boolean): { boards: BoardsState } {
  return {
    boards: {
      boards: [
        makeBoard({ id: 'b1', columns: [makeColumn({ tasks: [makeTask({ id: 't1' })] })] }),
        makeBoard({ id: 'b2', columns: [] }),
      ],
      loaded,
      error: null,
    },
  };
}

describe('boards guards', () => {
  let store: MockStore;
  const toast = { error: jest.fn() };

  beforeEach(() => {
    toast.error.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        // A mock store with real state: the guards' selectors read from it.
        provideMockStore({ initialState: stateWith(true) }),
        { provide: ToastService, useValue: toast },
      ],
    });
    store = TestBed.inject(MockStore);
  });

  /** Runs a guard for a URL with these params, the way the router would. */
  function run(guard: CanActivateFn, params: Record<string, string>): Observable<GuardResult> {
    const route = { paramMap: convertToParamMap(params) } as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(
      () => guard(route, {} as RouterStateSnapshot) as Observable<GuardResult>,
    );
  }

  /** The guard's answer: true, or the URL it redirects to. */
  async function result(guard: CanActivateFn, params: Record<string, string>) {
    const answer = await firstValueFrom(run(guard, params));
    return answer === true ? true : answer.toString();
  }

  describe('boardExistsGuard', () => {
    it('opens a board that exists', async () => {
      expect(await result(boardExistsGuard, { boardId: 'b1' })).toBe(true);
    });

    it('sends a missing board to Not Found', async () => {
      expect(await result(boardExistsGuard, { boardId: 'deleted' })).toBe('/not-found');
    });

    it('waits until boards have loaded before deciding', () => {
      store.setState(stateWith(false));
      const answers: GuardResult[] = [];

      run(boardExistsGuard, { boardId: 'b1' }).subscribe((answer) => answers.push(answer));
      expect(answers).toEqual([]); // Still loading: no answer yet.

      store.setState(stateWith(true));
      expect(answers).toEqual([true]);
    });
  });

  describe('taskExistsGuard', () => {
    it('opens a task that exists on the board', async () => {
      expect(await result(taskExistsGuard, { boardId: 'b1', taskId: 't1' })).toBe(true);
    });

    it('sends a missing task, or a task on another board, to Not Found', async () => {
      expect(await result(taskExistsGuard, { boardId: 'b1', taskId: 'deleted' })).toBe(
        '/not-found',
      );
      expect(await result(taskExistsGuard, { boardId: 'b2', taskId: 't1' })).toBe('/not-found');
    });
  });

  describe('boardHasColumnsGuard', () => {
    it('allows adding a task when the board has a column', async () => {
      expect(await result(boardHasColumnsGuard, { boardId: 'b1' })).toBe(true);
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('goes back to the board and says why when it has no columns', async () => {
      expect(await result(boardHasColumnsGuard, { boardId: 'b2' })).toBe('/boards/b2');
      expect(toast.error).toHaveBeenCalledWith('Add a column to this board before adding tasks.');
    });
  });
});
