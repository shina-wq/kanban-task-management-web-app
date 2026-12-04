import { makeBoard, makeColumn, makeTask } from '../../../../testing/test-data';
import { Board } from '../../models/board.model';
import { BoardsActions } from './boards.actions';
import { BoardsState, boardsFeature } from './boards.reducer';

// A reducer is a pure function (state, action) → new state: no TestBed, no mocks.
const { reducer } = boardsFeature;

function stateWith(boards: Board[]): BoardsState {
  return { boards, loaded: true, error: null };
}

/** Task ids per column of the first board, e.g. { todo: ['t1'], done: ['t2'] }. */
function taskIds(state: BoardsState): Record<string, string[]> {
  return Object.fromEntries(
    state.boards[0].columns.map((column) => [column.id, column.tasks.map((task) => task.id)]),
  );
}

describe('boards reducer', () => {
  let state: BoardsState;

  beforeEach(() => {
    state = stateWith([
      makeBoard({
        id: 'b1',
        columns: [
          makeColumn({
            id: 'todo',
            tasks: [
              makeTask({ id: 't1', subtasks: [{ title: 'Step', isCompleted: false }] }),
              makeTask({ id: 't2' }),
            ],
          }),
          makeColumn({ id: 'done', tasks: [makeTask({ id: 't3' })] }),
        ],
      }),
    ]);
  });

  describe('loading', () => {
    const initial = reducer(undefined, { type: '@@init' });

    it('starts empty and not loaded', () => {
      expect(initial).toEqual({ boards: [], loaded: false, error: null });
    });

    it('stores the boards on Load Success', () => {
      const boards = [makeBoard()];

      expect(reducer(initial, BoardsActions.loadSuccess({ boards }))).toEqual({
        boards,
        loaded: true,
        error: null,
      });
    });

    it('keeps the error on Load Failure, and clears it when retrying', () => {
      const failed = reducer(initial, BoardsActions.loadFailure({ error: 'Offline' }));
      expect(failed.error).toBe('Offline');
      expect(failed.loaded).toBe(false);

      expect(reducer(failed, BoardsActions.load()).error).toBeNull();
    });
  });

  it('never changes the old state (immutability)', () => {
    const before = structuredClone(state);

    const after = reducer(state, BoardsActions.deleteTask({ boardId: 'b1', taskId: 't1' }));

    expect(state).toEqual(before);
    expect(after).not.toBe(state);
  });

  describe('boards', () => {
    it('adds a created board', () => {
      const board = makeBoard({ id: 'b2' });

      expect(reducer(state, BoardsActions.createBoard({ board })).boards).toHaveLength(2);
    });

    it('renames a board, keeps tasks in kept columns and drops removed columns', () => {
      const next = reducer(
        state,
        BoardsActions.updateBoard({
          boardId: 'b1',
          name: 'Renamed',
          columns: [
            { id: 'todo', name: 'To do' },
            { id: 'new', name: 'Review' },
          ],
        }),
      );

      expect(next.boards[0].name).toBe('Renamed');
      expect(taskIds(next)).toEqual({ todo: ['t1', 't2'], new: [] });
    });

    it('deletes a board', () => {
      expect(reducer(state, BoardsActions.deleteBoard({ boardId: 'b1' })).boards).toEqual([]);
    });
  });

  describe('tasks', () => {
    it('adds a task to the end of its column', () => {
      const task = makeTask({ id: 't4' });

      const next = reducer(
        state,
        BoardsActions.createTask({ boardId: 'b1', columnId: 'done', task }),
      );

      expect(taskIds(next)['done']).toEqual(['t3', 't4']);
    });

    it('updates a task in place when its column stays the same', () => {
      const task = makeTask({ id: 't1', title: 'Edited' });

      const next = reducer(
        state,
        BoardsActions.updateTask({ boardId: 'b1', columnId: 'todo', task }),
      );

      expect(taskIds(next)['todo']).toEqual(['t1', 't2']);
      expect(next.boards[0].columns[0].tasks[0].title).toBe('Edited');
    });

    it('moves an updated task to the end of its new column', () => {
      const task = makeTask({ id: 't1' });

      const next = reducer(
        state,
        BoardsActions.updateTask({ boardId: 'b1', columnId: 'done', task }),
      );

      expect(taskIds(next)).toEqual({ todo: ['t2'], done: ['t3', 't1'] });
    });

    it('deletes a task', () => {
      const next = reducer(state, BoardsActions.deleteTask({ boardId: 'b1', taskId: 't2' }));

      expect(taskIds(next)['todo']).toEqual(['t1']);
    });

    it('toggles a subtask', () => {
      const action = BoardsActions.toggleSubtask({ boardId: 'b1', taskId: 't1', subtaskIndex: 0 });

      const once = reducer(state, action);
      expect(once.boards[0].columns[0].tasks[0].subtasks[0].isCompleted).toBe(true);
      expect(reducer(once, action).boards[0].columns[0].tasks[0].subtasks[0].isCompleted).toBe(
        false,
      );
    });

    it('moves a task to a position in another column (drag and drop)', () => {
      const next = reducer(
        state,
        BoardsActions.moveTask({ boardId: 'b1', taskId: 't2', toColumnId: 'done', toIndex: 0 }),
      );

      expect(taskIds(next)).toEqual({ todo: ['t1'], done: ['t2', 't3'] });
    });

    it('moves a task to the end of a column when no position is given', () => {
      const next = reducer(
        state,
        BoardsActions.moveTask({ boardId: 'b1', taskId: 't1', toColumnId: 'done' }),
      );

      expect(taskIds(next)['done']).toEqual(['t3', 't1']);
    });

    it.each([
      ['an unknown board', BoardsActions.deleteTask({ boardId: 'nope', taskId: 't1' })],
      ['an unknown task', BoardsActions.deleteTask({ boardId: 'b1', taskId: 'nope' })],
      [
        'an unknown column',
        BoardsActions.moveTask({ boardId: 'b1', taskId: 't1', toColumnId: 'nope' }),
      ],
    ])('changes nothing for %s', (_, action) => {
      expect(reducer(state, action).boards).toEqual(state.boards);
    });
  });
});
