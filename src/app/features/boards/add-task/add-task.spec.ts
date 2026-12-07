import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { makeBoard, makeColumn } from '../../../../testing/test-data';
import { BoardError, BoardService } from '../../../core/services/board.service';
import { ToastService } from '../../../core/services/toast.service';
import { AddTask } from './add-task';

describe('AddTask', () => {
  let fixture: ComponentFixture<AddTask>;
  let element: HTMLElement;
  let navigate: jest.SpyInstance;

  const board = makeBoard({
    id: 'b1',
    columns: [makeColumn({ id: 'todo', name: 'Todo' }), makeColumn({ id: 'done', name: 'Done' })],
  });
  const boardService = {
    getBoard: jest.fn(() => board),
    taskTitles: jest.fn(() => ['Existing']),
    createTask: jest.fn(),
  };
  const toast = { success: jest.fn(), error: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    boardService.createTask.mockReset(); // Also drops a throwing implementation set by a test.
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toast },
      ],
    });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(AddTask);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('boardId', 'b1');
    await fixture.whenStable();
  });

  async function type(selector: string, value: string): Promise<void> {
    const input = element.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  /** Fills in the title and both starting subtasks, then submits. */
  async function fillAndSubmit(): Promise<void> {
    await type('#task-title', 'New task');
    await type('[aria-label="Subtask 1"]', 'One');
    await type('[aria-label="Subtask 2"]', 'Two');
    (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  }

  it('opens a new task in the first column, with two empty subtasks', () => {
    expect(element.querySelector('h2')?.textContent).toBe('Add New Task');
    expect((element.querySelector('#task-status') as HTMLSelectElement).value).toBe('todo');
    expect(element.querySelectorAll('.form-row')).toHaveLength(2);
  });

  it("checks titles against the board's other tasks", () => {
    expect(boardService.taskTitles).toHaveBeenCalledWith('b1');
  });

  it('creates the task, says so, and goes back to the board', async () => {
    await fillAndSubmit();

    expect(boardService.createTask).toHaveBeenCalledWith('b1', {
      title: 'New task',
      description: '',
      subtasks: [
        { title: 'One', isCompleted: false },
        { title: 'Two', isCompleted: false },
      ],
      columnId: 'todo',
      dueDate: '',
    });
    expect(toast.success).toHaveBeenCalledWith('Task created');
    expect(navigate).toHaveBeenCalledWith(['/boards', 'b1'], {
      queryParamsHandling: 'preserve',
      replaceUrl: true,
    });
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });

  it('shows the error and stays open when the task cannot be created', async () => {
    boardService.createTask.mockImplementation(() => {
      throw new BoardError('That status no longer exists. Pick another one.');
    });

    await fillAndSubmit();

    expect(toast.error).toHaveBeenCalledWith('That status no longer exists. Pick another one.');
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });

  it('reports unsaved changes once the user types', async () => {
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);

    await type('#task-title', 'Draft');

    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });
});
