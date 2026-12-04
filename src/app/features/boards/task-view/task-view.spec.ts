import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { makeBoard, makeColumn, makeTask } from '../../../../testing/test-data';
import { Board } from '../../../core/models/board.model';
import { BoardService } from '../../../core/services/board.service';
import { ToastAction, ToastService } from '../../../core/services/toast.service';
import { findTask } from '../../../core/utils/boards';
import { TaskView } from './task-view';

describe('TaskView', () => {
  let fixture: ComponentFixture<TaskView>;
  let element: HTMLElement;
  let board: Board;

  // The mock reads from `board`; toggleSubtask changes it the way the store would.
  const boardService = {
    getBoard: jest.fn(() => board),
    findTask: jest.fn(() => findTask([board], 'b1', 't1')),
    toggleSubtask: jest.fn((_b: string, _t: string, index: number) => {
      const subtask = findTask([board], 'b1', 't1')!.task.subtasks[index];
      subtask.isCompleted = !subtask.isCompleted;
    }),
    moveTask: jest.fn(),
  };
  const toast = { success: jest.fn(), ask: jest.fn() };

  /** Renders task t1 in the first of these columns. */
  async function render(...columnNames: string[]): Promise<void> {
    board = makeBoard({
      id: 'b1',
      columns: columnNames.map((name, i) =>
        makeColumn({
          id: name.toLowerCase(),
          name,
          tasks:
            i === 0
              ? [
                  makeTask({
                    id: 't1',
                    title: 'Write tests',
                    description: 'With Jest',
                    subtasks: [
                      { title: 'Set up', isCompleted: true },
                      { title: 'Write', isCompleted: false },
                    ],
                  }),
                ]
              : [],
        }),
      ),
    });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toast },
      ],
    });
    fixture = TestBed.createComponent(TaskView);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('boardId', 'b1');
    fixture.componentRef.setInput('taskId', 't1');
    await fixture.whenStable();
  }

  function checkbox(index: number): HTMLInputElement {
    return element.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')[index];
  }

  beforeEach(() => jest.clearAllMocks());

  it('shows the task, its subtasks and its current status', async () => {
    await render('Todo', 'Doing', 'Done');

    expect(element.querySelector('h2')?.textContent).toBe('Write tests');
    expect(element.textContent).toContain('With Jest');
    expect(element.querySelector('legend')?.textContent).toContain('Subtasks (1 of 2)');
    expect(checkbox(0).checked).toBe(true);
    expect(checkbox(1).checked).toBe(false);
    expect((element.querySelector('#task-status') as HTMLSelectElement).value).toBe('todo');
  });

  it('moves the task when another status is picked', async () => {
    await render('Todo', 'Doing', 'Done');
    const select = element.querySelector('#task-status') as HTMLSelectElement;

    select.value = 'done';
    select.dispatchEvent(new Event('change'));

    expect(boardService.moveTask).toHaveBeenCalledWith('b1', 't1', 'done');
  });

  it('on a Todo/Doing/Done board, moves a finished task to Done, with Undo', async () => {
    await render('Todo', 'Doing', 'Done');

    checkbox(1).click(); // The last unchecked subtask: the task is now done.

    expect(boardService.toggleSubtask).toHaveBeenCalledWith('b1', 't1', 1);
    expect(boardService.moveTask).toHaveBeenCalledWith('b1', 't1', 'done');

    const [message, undo] = toast.success.mock.calls[0] as [string, ToastAction];
    expect(message).toBe('Moved to Done');
    undo.run();
    expect(boardService.moveTask).toHaveBeenLastCalledWith('b1', 't1', 'todo', 0);
  });

  it('on a board that may not be a flow, asks before moving', async () => {
    await render('Backlog', 'Review');

    checkbox(1).click();

    expect(boardService.moveTask).not.toHaveBeenCalled();
    const [question, answer] = toast.ask.mock.calls[0] as [string, ToastAction];
    expect(question).toBe('Move to Review?');
    answer.run();
    expect(boardService.moveTask).toHaveBeenCalledWith('b1', 't1', 'review');
  });

  it('does not move the task when the change does not call for it', async () => {
    await render('Todo', 'Doing', 'Done');

    checkbox(0).click(); // Unchecking in Todo: still not started, stays in Todo.

    expect(boardService.toggleSubtask).toHaveBeenCalledWith('b1', 't1', 0);
    expect(boardService.moveTask).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
