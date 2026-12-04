import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { makeBoard, makeColumn, makeTask } from '../../../../testing/test-data';
import { Board } from '../../../core/models/board.model';
import { BoardService } from '../../../core/services/board.service';
import { ToastService } from '../../../core/services/toast.service';
import { findBoard, findTask } from '../../../core/utils/boards';
import { DeleteConfirm } from './delete-confirm';

describe('DeleteConfirm', () => {
  let fixture: ComponentFixture<DeleteConfirm>;
  let element: HTMLElement;
  let navigate: jest.SpyInstance;
  let boards: Board[];

  const boardService = {
    boards: jest.fn(() => boards),
    getBoard: jest.fn((id: string) => findBoard(boards, id)),
    findTask: jest.fn((boardId: string, taskId: string) => findTask(boards, boardId, taskId)),
    // Deleting a board removes it, as the store would.
    deleteBoard: jest.fn((id: string) => (boards = boards.filter((b) => b.id !== id))),
    deleteTask: jest.fn(),
  };
  const toast = { success: jest.fn() };

  async function render(params: { boardId: string; taskId?: string }): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toast },
      ],
    });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(DeleteConfirm);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('boardId', params.boardId);
    if (params.taskId) fixture.componentRef.setInput('taskId', params.taskId);
    await fixture.whenStable();
  }

  function click(label: string): void {
    [...element.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!.click();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    boards = [
      makeBoard({
        id: 'b1',
        name: 'Launch',
        columns: [makeColumn({ tasks: [makeTask({ id: 't1', title: 'Write tests' })] })],
      }),
      makeBoard({ id: 'b2', name: 'Roadmap' }),
    ];
  });

  describe('a task', () => {
    beforeEach(() => render({ boardId: 'b1', taskId: 't1' }));

    it('names the task in the question', () => {
      expect(element.querySelector('h2')?.textContent).toContain('Delete this task?');
      expect(element.textContent).toContain('‘Write tests’ task');
    });

    it('deletes it, says so, and goes back to the board', () => {
      click('Delete');

      expect(boardService.deleteTask).toHaveBeenCalledWith('b1', 't1');
      expect(toast.success).toHaveBeenCalledWith('Task deleted');
      expect(navigate).toHaveBeenCalledWith(['/boards', 'b1'], { queryParamsHandling: 'preserve' });
    });

    it('deletes nothing on Cancel', () => {
      click('Cancel');

      expect(boardService.deleteTask).not.toHaveBeenCalled();
      expect(navigate).toHaveBeenCalled(); // The modal closes.
    });
  });

  describe('a board', () => {
    it('names the board in the question', async () => {
      await render({ boardId: 'b1' });

      expect(element.querySelector('h2')?.textContent).toContain('Delete this board?');
      expect(element.textContent).toContain('‘Launch’ board');
    });

    it('deletes it, says so, and opens the next board', async () => {
      await render({ boardId: 'b1' });

      click('Delete');

      expect(boardService.deleteBoard).toHaveBeenCalledWith('b1');
      expect(toast.success).toHaveBeenCalledWith('“Launch” board deleted');
      expect(navigate).toHaveBeenCalledWith(['/boards', 'b2']);
    });

    it('goes to the boards overview after deleting the last board', async () => {
      boards = [boards[1]];
      await render({ boardId: 'b2' });

      click('Delete');

      expect(navigate).toHaveBeenCalledWith(['/boards']);
    });
  });
});
