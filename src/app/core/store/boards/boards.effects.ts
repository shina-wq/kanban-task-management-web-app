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

// Loads the boards as soon as the app starts.
export const init = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => BoardsActions.load()),
    ),
  { functional: true },
);

// Read boards from the API.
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

// Save updated boards to the API.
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

// Shows an error and reloads boards when a save fails.
export const saveFailure = createEffect(
  (actions$ = inject(Actions), toast = inject(ToastService)) =>
    actions$.pipe(
      ofType(BoardsActions.saveFailure),
      tap(({ error }) => toast.error(error)),
      map(() => BoardsActions.load()),
    ),
  { functional: true },
);

// The API request for one change.
function saveRequest(
  api: BoardApiService,
  action: { type: string; boardId: string },
  boards: Board[],
): Observable<unknown> {
  if (action.type === BoardsActions.deleteBoard.type) return api.delete(action.boardId);
  const board = findBoard(boards, action.boardId);
  return board ? api.update(board) : EMPTY;
}
