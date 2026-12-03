import { inject } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  EMPTY,
  Observable,
  catchError,
  concatMap,
  exhaustMap,
  map,
  of,
  tap,
  withLatestFrom,
} from 'rxjs';
import { Board } from '../../models/board.model';
import { BoardApiService } from '../../services/board-api.service';
import { ToastService } from '../../services/toast.service';
import { findBoard } from '../../utils/boards';
import { BoardsActions } from './boards.actions';
import { selectBoards } from './boards.selectors';

/**
 * Side effects: work outside the store (calling the boards API).
 * Each effect listens for actions and, when it has a result, dispatches a new action.
 */

/** Loads the boards as soon as the app starts. */
export const init = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => BoardsActions.load()),
    ),
  { functional: true },
);

/**
 * Load → GET /boards → Load Success (or Load Failure).
 * exhaustMap ignores repeat Loads while one is in flight. Boards load once; the store
 * then acts as the cache, so changing pages never refetches.
 */
export const load = createEffect(
  (actions$ = inject(Actions), api = inject(BoardApiService)) =>
    actions$.pipe(
      ofType(BoardsActions.load),
      exhaustMap(() =>
        api.getAll().pipe(
          map((boards) => BoardsActions.loadSuccess({ boards })),
          // The error interceptor has already turned the failure into a friendly message.
          catchError((error: Error) => of(BoardsActions.loadFailure({ error: error.message }))),
        ),
      ),
    ),
  { functional: true },
);

/**
 * Optimistic saving: the reducer has already changed the board on screen; this sends
 * the change to the API. Deleting a board → DELETE; any other change → PUT the whole
 * board (tasks live inside it). concatMap sends one request at a time, in order.
 */
export const save = createEffect(
  (actions$ = inject(Actions), store = inject(Store), api = inject(BoardApiService)) =>
    actions$.pipe(
      ofType(
        BoardsActions.updateBoard,
        BoardsActions.deleteBoard,
        BoardsActions.createTask,
        BoardsActions.updateTask,
        BoardsActions.deleteTask,
        BoardsActions.toggleSubtask,
        BoardsActions.moveTask,
      ),
      withLatestFrom(store.select(selectBoards)),
      concatMap(([action, boards]) =>
        saveRequest(api, action, boards).pipe(
          map(() => BoardsActions.saveSuccess()),
          catchError((error: Error) => of(BoardsActions.saveFailure({ error: error.message }))),
        ),
      ),
    ),
  { functional: true },
);

/** Save failed → tell the user, then reload so the screen matches the server again. */
export const saveFailure = createEffect(
  (actions$ = inject(Actions), toast = inject(ToastService)) =>
    actions$.pipe(
      ofType(BoardsActions.saveFailure),
      tap(({ error }) => toast.error(error)),
      map(() => BoardsActions.load()),
    ),
  { functional: true },
);

/** The API request for one change. */
function saveRequest(
  api: BoardApiService,
  action: { type: string; boardId: string },
  boards: Board[],
): Observable<unknown> {
  if (action.type === BoardsActions.deleteBoard.type) return api.delete(action.boardId);
  const board = findBoard(boards, action.boardId);
  return board ? api.update(board) : EMPTY;
}
