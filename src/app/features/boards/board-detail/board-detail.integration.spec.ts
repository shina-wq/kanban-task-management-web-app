import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { makeBoard, makeColumn, makeTask } from '../../../../testing/test-data';
import { Board } from '../../../core/models/board.model';
import { BoardApiService } from '../../../core/services/board-api.service';
import { BoardService } from '../../../core/services/board.service';
import { ToastService } from '../../../core/services/toast.service';
import * as boardsEffects from '../../../core/store/boards/boards.effects';
import { boardsFeature } from '../../../core/store/boards/boards.reducer';
import { BoardColumn } from '../board-column/board-column';
import { BoardDetail } from './board-detail';

/**
 * Integration test: BoardDetail with its real children (BoardColumn, TaskCard) and the real
 * BoardService, NgRx store, reducer and effects. Only the HTTP layer (BoardApiService) is
 * mocked, so the whole path is tested: API → effects → store → service → components → screen.
 */
describe('BoardDetail (integration)', () => {
  let fixture: ComponentFixture<BoardDetail>;
  let element: HTMLElement;
  let api: { getAll: jest.Mock; update: jest.Mock; delete: jest.Mock };

  const serverBoard = (): Board =>
    makeBoard({
      id: 'b1',
      columns: [
        makeColumn({
          id: 'todo',
          name: 'Todo',
          tasks: [makeTask({ id: 't1', title: 'Design' }), makeTask({ id: 't2', title: 'Build' })],
        }),
        makeColumn({ id: 'done', name: 'Done', tasks: [makeTask({ id: 't3', title: 'Plan' })] }),
      ],
    });

  beforeEach(async () => {
    api = {
      getAll: jest.fn(() => of([serverBoard()])),
      update: jest.fn((board: Board) => of(board)),
      delete: jest.fn(() => of(undefined)),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideStore(),
        provideState(boardsFeature),
        provideEffects(boardsEffects),
        { provide: BoardApiService, useValue: api },
      ],
    });

    fixture = TestBed.createComponent(BoardDetail);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('boardId', 'b1');
    await fixture.whenStable();
  });

  /** Task titles on screen, per column, e.g. { Todo: ['Design', 'Build'], Done: ['Plan'] }. */
  function screen(): Record<string, string[]> {
    const columns: Record<string, string[]> = {};
    element.querySelectorAll('app-board-column').forEach((column) => {
      const name = column.querySelector('.name')!.textContent!;
      columns[name] = [...column.querySelectorAll('app-task-card h3')].map((title) =>
        title.textContent!.trim(),
      );
    });
    return columns;
  }

  it('shows the boards loaded from the API at startup', () => {
    expect(api.getAll).toHaveBeenCalledTimes(1);
    expect(screen()).toEqual({ Todo: ['Design', 'Build'], Done: ['Plan'] });
  });

  it('updates the screen when BoardService changes the shared state', async () => {
    TestBed.inject(BoardService).createTask('b1', {
      title: 'Test',
      description: '',
      subtasks: [],
      columnId: 'done',
      dueDate: '',
    });
    await fixture.whenStable();

    expect(screen()['Done']).toEqual(['Plan', 'Test']);
  });

  it('moves a dropped task, re-renders both columns, and saves the board', async () => {
    // A column's output → BoardDetail → BoardService → store → every column re-renders.
    const todoColumn = fixture.debugElement.query(By.directive(BoardColumn));
    todoColumn.componentInstance.taskDropped.emit({ taskId: 't1', columnId: 'done', index: 0 });
    await fixture.whenStable();

    expect(screen()).toEqual({ Todo: ['Build'], Done: ['Design', 'Plan'] });

    // The save effect sent the changed board to the API.
    const saved: Board = api.update.mock.calls[0][0];
    expect(saved.columns[1].tasks.map((task) => task.id)).toEqual(['t1', 't3']);
  });

  it('filters tasks by the search term and says how many are shown', async () => {
    fixture.componentRef.setInput('search', 'de');
    await fixture.whenStable();

    expect(screen()).toEqual({ Todo: ['Design'], Done: [] });
    expect(element.querySelector('.search-note')?.textContent).toContain('Showing 1 of 3 tasks');
  });

  it('shows no task when nothing matches the search', async () => {
    fixture.componentRef.setInput('search', 'xyz');
    await fixture.whenStable();

    expect(screen()).toEqual({ Todo: [], Done: [] });
    expect(element.querySelector('.search-note')?.textContent).toContain('Showing 0 of 3 tasks');
  });

  it('treats a search of only spaces as no search', async () => {
    fixture.componentRef.setInput('search', '   ');
    await fixture.whenStable();

    expect(screen()).toEqual({ Todo: ['Design', 'Build'], Done: ['Plan'] });
    expect(element.querySelector('.search-note')).toBeNull();
  });

  it('shows an error and reloads from the server when a save fails', async () => {
    api.update.mockReturnValue(throwError(() => new Error('The server had a problem.')));

    TestBed.inject(BoardService).deleteTask('b1', 't1');
    await fixture.whenStable();

    expect(TestBed.inject(ToastService).current()?.message).toBe('The server had a problem.');
    expect(api.getAll).toHaveBeenCalledTimes(2);
    // The reload brought back the server's version, so the deleted task is back.
    expect(screen()['Todo']).toEqual(['Design', 'Build']);
  });
});
