import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, throwError } from 'rxjs';
import { makeBoard, makeColumn, makeTask } from '../../../testing/test-data';
import { Board, TaskDraft } from '../models/board.model';
import { BoardsActions } from '../store/boards/boards.actions';
import { selectBoards } from '../store/boards/boards.selectors';
import { BoardApiService } from './board-api.service';
import { BoardError, BoardService, saveErrorMessage } from './board.service';

const board = makeBoard({
  id: 'b1',
  columns: [
    makeColumn({ id: 'todo', tasks: [makeTask({ id: 't1', title: 'First' })] }),
    makeColumn({ id: 'done', tasks: [makeTask({ id: 't2', title: 'Second' })] }),
  ],
});

const draft: TaskDraft = {
  title: '  New task  ',
  description: ' Details ',
  subtasks: [{ title: ' Step ', isCompleted: false }],
  columnId: 'todo',
  dueDate: '',
};

describe('BoardService', () => {
  let service: BoardService;
  let store: MockStore;
  let dispatch: jest.SpyInstance;
  const api = { create: jest.fn() };

  beforeEach(() => {
    api.create.mockReset();
    TestBed.configureTestingModule({
      providers: [
        // A mock store: selectors return what the test sets, and dispatch does nothing.
        provideMockStore({ selectors: [{ selector: selectBoards, value: [board] }] }),
        { provide: BoardApiService, useValue: api },
      ],
    });
    service = TestBed.inject(BoardService);
    store = TestBed.inject(MockStore);
    dispatch = jest.spyOn(store, 'dispatch');
  });

  describe('queries', () => {
    it('finds a board and a task with its column', () => {
      expect(service.getBoard('b1')).toBe(board);
      expect(service.getBoard('missing')).toBeUndefined();
      expect(service.findTask('b1', 't2')?.column.id).toBe('done');
    });

    it('lists task titles, leaving out the task being edited', () => {
      expect(service.taskTitles('b1')).toEqual(['First', 'Second']);
      expect(service.taskTitles('b1', 't1')).toEqual(['Second']);
      expect(service.taskTitles('missing')).toEqual([]);
    });
  });

  describe('actions', () => {
    it('dispatches Load', () => {
      service.load();

      expect(dispatch).toHaveBeenCalledWith(BoardsActions.load());
    });

    it('dispatches Move Task with the new column and position', () => {
      service.moveTask('b1', 't1', 'done', 0);

      expect(dispatch).toHaveBeenCalledWith(
        BoardsActions.moveTask({ boardId: 'b1', taskId: 't1', toColumnId: 'done', toIndex: 0 }),
      );
    });

    it('trims board names and gives new columns an id', () => {
      service.updateBoard('b1', {
        name: ' Renamed ',
        columns: [{ id: 'todo', name: ' Todo ' }, { name: 'New' }],
      });

      expect(dispatch).toHaveBeenCalledWith(
        BoardsActions.updateBoard({
          boardId: 'b1',
          name: 'Renamed',
          columns: [
            { id: 'todo', name: 'Todo' },
            { id: expect.any(String), name: 'New' },
          ],
        }),
      );
    });
  });

  describe('createTask', () => {
    it('dispatches a cleaned-up task and returns it', () => {
      const task = service.createTask('b1', draft);

      expect(task).toEqual({
        id: expect.any(String),
        title: 'New task',
        description: 'Details',
        subtasks: [{ title: 'Step', isCompleted: false }],
        dueDate: undefined,
      });
      expect(dispatch).toHaveBeenCalledWith(
        BoardsActions.createTask({ boardId: 'b1', columnId: 'todo', task }),
      );
    });

    it('throws a BoardError and dispatches nothing when the column is gone', () => {
      expect(() => service.createTask('b1', { ...draft, columnId: 'deleted' })).toThrow(
        new BoardError('That status no longer exists. Pick another one.'),
      );
      expect(dispatch).not.toHaveBeenCalled();
    });
  });

  describe('updateTask', () => {
    it('dispatches the updated task, keeping its id', () => {
      service.updateTask('b1', 't1', { ...draft, columnId: 'done' });

      expect(dispatch).toHaveBeenCalledWith(
        BoardsActions.updateTask({
          boardId: 'b1',
          columnId: 'done',
          task: expect.objectContaining({ id: 't1', title: 'New task' }),
        }),
      );
    });

    it('throws a BoardError and dispatches nothing when the task is gone', () => {
      expect(() => service.updateTask('b1', 'deleted', draft)).toThrow(
        'This task no longer exists.',
      );
      expect(dispatch).not.toHaveBeenCalled();
    });
  });

  describe('createBoard', () => {
    const boardDraft = { name: ' Roadmap ', columns: [{ name: ' Now ' }] };

    it('saves the board on the server, then adds the saved board to the store', () => {
      const saved = makeBoard({ id: 'server-id', name: 'Roadmap' });
      api.create.mockReturnValue(of(saved));

      let result: Board | undefined;
      service.createBoard(boardDraft).subscribe((board) => (result = board));

      expect(api.create).toHaveBeenCalledWith({
        name: 'Roadmap',
        columns: [{ id: expect.any(String), name: 'Now', tasks: [] }],
      });
      expect(result).toBe(saved);
      expect(dispatch).toHaveBeenCalledWith(BoardsActions.createBoard({ board: saved }));
    });

    it('passes the error on and changes nothing when the server fails', () => {
      api.create.mockReturnValue(throwError(() => new Error('Server down')));

      let error: Error | undefined;
      service.createBoard(boardDraft).subscribe({ error: (e) => (error = e) });

      expect(error?.message).toBe('Server down');
      expect(dispatch).not.toHaveBeenCalled();
    });
  });
});

describe('saveErrorMessage', () => {
  it('shows a BoardError message as it is', () => {
    expect(saveErrorMessage(new BoardError('This task no longer exists.'))).toBe(
      'This task no longer exists.',
    );
  });

  it('hides other errors behind a general message', () => {
    expect(saveErrorMessage(new TypeError('x is undefined'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
