import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { makeColumn, makeTask } from '../../../../testing/test-data';
import { TaskLocation } from '../../../core/models/board.model';
import { BoardError, BoardService } from '../../../core/services/board.service';
import { ToastService } from '../../../core/services/toast.service';
import { EditTask } from './edit-task';

describe('EditTask', () => {
  let fixture: ComponentFixture<EditTask>;
  let element: HTMLElement;
  let navigate: jest.SpyInstance;

  const task = makeTask({
    id: 't1',
    title: 'Write tests',
    description: 'With Jest',
    subtasks: [{ title: 'Set up', isCompleted: true }],
    dueDate: '2099-01-15',
  });
  const doing = makeColumn({ id: 'doing', name: 'Doing', tasks: [task] });
  const boardService = {
    getBoard: jest.fn(() => ({ id: 'b1', name: 'B', columns: [makeColumn(), doing] })),
    taskTitles: jest.fn(() => []),
    findTask: jest.fn((): TaskLocation | undefined => ({ task, column: doing })),
    updateTask: jest.fn(),
  };
  const toast = { success: jest.fn(), error: jest.fn() };

  async function render(): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toast },
      ],
    });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(EditTask);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('boardId', 'b1');
    fixture.componentRef.setInput('taskId', 't1');
    await fixture.whenStable();
  }

  async function typeTitleAndSubmit(title: string): Promise<void> {
    const input = element.querySelector('#task-title') as HTMLInputElement;
    input.value = title;
    input.dispatchEvent(new Event('input'));
    (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    boardService.updateTask.mockReset(); // Also drops a throwing implementation set by a test.
  });

  it("fills the form with the task's values and its current status", async () => {
    await render();

    expect((element.querySelector('#task-title') as HTMLInputElement).value).toBe('Write tests');
    expect((element.querySelector('#task-description') as HTMLTextAreaElement).value).toBe(
      'With Jest',
    );
    expect((element.querySelector('#task-status') as HTMLSelectElement).value).toBe('doing');
    expect((element.querySelector('#task-due-date') as HTMLInputElement).value).toBe('2099-01-15');
  });

  it('lets the task keep its own title (only other titles count as taken)', async () => {
    await render();

    expect(boardService.taskTitles).toHaveBeenCalledWith('b1', 't1');
  });

  it('saves the changes, says so, and goes back to the board', async () => {
    await render();

    await typeTitleAndSubmit('Write more tests');

    expect(boardService.updateTask).toHaveBeenCalledWith(
      'b1',
      't1',
      expect.objectContaining({ title: 'Write more tests', columnId: 'doing' }),
    );
    expect(toast.success).toHaveBeenCalledWith('Task updated');
    expect(navigate).toHaveBeenCalledWith(['/boards', 'b1'], expect.anything());
  });

  it('shows the error and stays open when the task was deleted meanwhile', async () => {
    boardService.updateTask.mockImplementation(() => {
      throw new BoardError('This task no longer exists.');
    });
    await render();

    await typeTitleAndSubmit('Too late');

    expect(toast.error).toHaveBeenCalledWith('This task no longer exists.');
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });

  it('shows no form when the task does not exist', async () => {
    boardService.findTask.mockReturnValueOnce(undefined);
    await render();

    expect(element.querySelector('app-task-form')).toBeNull();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });
});
