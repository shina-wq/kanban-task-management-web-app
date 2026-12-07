import { Action, Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import { Observable, Subject, firstValueFrom, of, throwError, toArray } from 'rxjs';
import { makeBoard } from '../../../../testing/test-data';
import { Board } from '../../models/board.model';
import { BoardApiService } from '../../services/board-api.service';
import { ToastService } from '../../services/toast.service';
import { BoardsActions } from './boards.actions';
import * as effects from './boards.effects';

// Functional effects are plain functions: their dependencies are parameters,
// so tests pass mocks straight in (no TestBed needed).

/** A stream of actions, as if they were dispatched one after another. */
function actionsOf(...actions: Action[]): Actions {
  return new Actions(of(...actions));
}

/** Collects everything an effect dispatches, once its stream completes. */
function collect(effect$: Observable<Action>): Promise<Action[]> {
  return firstValueFrom(effect$.pipe(toArray()));
}

describe('boards effects', () => {
  const board = makeBoard({ id: 'b1' });
  let api: { getAll: jest.Mock; update: jest.Mock; delete: jest.Mock };

  beforeEach(() => {
    api = { getAll: jest.fn(), update: jest.fn(), delete: jest.fn() };
  });

  function apiService(): BoardApiService {
    return api as unknown as BoardApiService;
  }

  describe('load', () => {
    it('dispatches Load Success with the boards from the API', async () => {
      api.getAll.mockReturnValue(of([board]));

      const dispatched = await collect(effects.load(actionsOf(BoardsActions.load()), apiService()));

      expect(dispatched).toEqual([BoardsActions.loadSuccess({ boards: [board] })]);
    });

    it('dispatches Load Failure with the error message when the API fails', async () => {
      api.getAll.mockReturnValue(throwError(() => new Error("Can't reach the server.")));

      const dispatched = await collect(effects.load(actionsOf(BoardsActions.load()), apiService()));

      expect(dispatched).toEqual([BoardsActions.loadFailure({ error: "Can't reach the server." })]);
    });

    it('ignores a second Load while the first request is still running', () => {
      const response = new Subject<Board[]>(); // A request that hasn't answered yet.
      api.getAll.mockReturnValue(response);
      const dispatched: Action[] = [];

      effects
        .load(actionsOf(BoardsActions.load(), BoardsActions.load()), apiService())
        .subscribe((action) => dispatched.push(action));
      expect(api.getAll).toHaveBeenCalledTimes(1);
      expect(dispatched).toEqual([]); // Nothing yet: still waiting for the server.

      response.next([board]);
      expect(dispatched).toEqual([BoardsActions.loadSuccess({ boards: [board] })]);
    });
  });

  describe('save', () => {
    /** A store whose boards are the state after the reducer applied the change. */
    const store = { select: () => of([board]) } as unknown as Store;

    it('PUTs the changed board, then dispatches Save Success', async () => {
      api.update.mockReturnValue(of(board));
      const action = BoardsActions.deleteTask({ boardId: 'b1', taskId: 't1' });

      const dispatched = await collect(effects.save(actionsOf(action), store, apiService()));

      expect(api.update).toHaveBeenCalledWith(board);
      expect(dispatched).toEqual([BoardsActions.saveSuccess()]);
    });

    it('DELETEs a deleted board', async () => {
      api.delete.mockReturnValue(of(undefined));

      const dispatched = await collect(
        effects.save(actionsOf(BoardsActions.deleteBoard({ boardId: 'b1' })), store, apiService()),
      );

      expect(api.delete).toHaveBeenCalledWith('b1');
      expect(api.update).not.toHaveBeenCalled();
      expect(dispatched).toEqual([BoardsActions.saveSuccess()]);
    });

    it('dispatches Save Failure with the error message when the API fails', async () => {
      api.update.mockReturnValue(throwError(() => new Error('The server had a problem.')));
      const action = BoardsActions.toggleSubtask({ boardId: 'b1', taskId: 't1', subtaskIndex: 0 });

      const dispatched = await collect(effects.save(actionsOf(action), store, apiService()));

      expect(dispatched).toEqual([
        BoardsActions.saveFailure({ error: 'The server had a problem.' }),
      ]);
    });
  });

  describe('saveFailure', () => {
    it('shows the error in a toast, then reloads the boards', async () => {
      const toast = { error: jest.fn() } as unknown as ToastService;

      const dispatched = await collect(
        effects.saveFailure(actionsOf(BoardsActions.saveFailure({ error: 'Oops' })), toast),
      );

      expect(toast.error).toHaveBeenCalledWith('Oops');
      expect(dispatched).toEqual([BoardsActions.load()]);
    });
  });
});
