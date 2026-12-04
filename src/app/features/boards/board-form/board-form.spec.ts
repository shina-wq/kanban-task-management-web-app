import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { makeBoard, makeColumn } from '../../../../testing/test-data';
import { BoardService } from '../../../core/services/board.service';
import { ToastService } from '../../../core/services/toast.service';
import { BoardForm } from './board-form';

describe('BoardForm', () => {
  let fixture: ComponentFixture<BoardForm>;
  let element: HTMLElement;
  let navigate: jest.SpyInstance;

  const existing = makeBoard({
    id: 'b1',
    name: 'Launch',
    columns: [makeColumn({ id: 'c1', name: 'Todo' }), makeColumn({ id: 'c2', name: 'Done' })],
  });
  const boardService = {
    getBoard: jest.fn((id: string) => (id === 'b1' ? existing : undefined)),
    createBoard: jest.fn(),
    updateBoard: jest.fn(),
  };
  const toast = { success: jest.fn(), error: jest.fn() };

  async function render(boardId?: string): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toast },
      ],
    });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(BoardForm);
    element = fixture.nativeElement;
    if (boardId) fixture.componentRef.setInput('boardId', boardId);
    await fixture.whenStable();
  }

  function input(selector: string): HTMLInputElement {
    return element.querySelector(selector) as HTMLInputElement;
  }

  /** Column names shown in the form. */
  function columnNames(): string[] {
    return [...element.querySelectorAll<HTMLInputElement>('.form-row input')].map((i) => i.value);
  }

  async function type(selector: string, value: string): Promise<void> {
    input(selector).value = value;
    input(selector).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function click(label: string): Promise<void> {
    [...element.querySelectorAll('button')]
      .find((button) => button.textContent?.trim() === label)!
      .click();
    await fixture.whenStable();
  }

  beforeEach(() => jest.clearAllMocks());

  describe('a new board', () => {
    beforeEach(() => render());

    it('starts with a Todo and a Doing column', () => {
      expect(element.querySelector('h2')?.textContent).toBe('Add New Board');
      expect(columnNames()).toEqual(['Todo', 'Doing']);
    });

    it('blocks saving without a name, and says why', async () => {
      await click('Create New Board');

      expect(element.querySelector('.error')?.textContent).toBe("Can't be empty");
      expect(boardService.createBoard).not.toHaveBeenCalled();
    });

    it('creates the board on the server, then opens it', async () => {
      boardService.createBoard.mockReturnValue(of(makeBoard({ id: 'new-id', name: 'Roadmap' })));

      await type('#board-name', 'Roadmap');
      await click('Create New Board');

      expect(boardService.createBoard).toHaveBeenCalledWith({
        name: 'Roadmap',
        columns: [
          { id: undefined, name: 'Todo' },
          { id: undefined, name: 'Doing' },
        ],
      });
      expect(toast.success).toHaveBeenCalledWith('“Roadmap” board created');
      expect(navigate).toHaveBeenCalledWith(['/boards', 'new-id']);
      expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
    });

    it('shows the error and keeps the form open when the server fails', async () => {
      boardService.createBoard.mockReturnValue(
        throwError(() => new Error("Can't reach the server.")),
      );

      await type('#board-name', 'Roadmap');
      await click('Create New Board');

      expect(toast.error).toHaveBeenCalledWith("Can't reach the server.");
      expect(navigate).not.toHaveBeenCalled();
      expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true); // Can try again.
    });

    it('adds and removes columns, which counts as an unsaved change', async () => {
      expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);

      await click('+ Add New Column');
      expect(columnNames()).toEqual(['Todo', 'Doing', '']);

      (element.querySelector('[aria-label="Remove column Todo"]') as HTMLButtonElement).click();
      await fixture.whenStable();
      expect(columnNames()).toEqual(['Doing', '']);
      expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
    });
  });

  describe('an existing board', () => {
    beforeEach(() => render('b1'));

    it("is filled in with the board's name and columns", () => {
      expect(element.querySelector('h2')?.textContent).toBe('Edit Board');
      expect(input('#board-name').value).toBe('Launch');
      expect(columnNames()).toEqual(['Todo', 'Done']);
    });

    it('saves the changes, keeping the column ids, and goes back to the board', async () => {
      await type('#board-name', 'Launch v2');
      await click('Save Changes');

      expect(boardService.updateBoard).toHaveBeenCalledWith('b1', {
        name: 'Launch v2',
        columns: [
          { id: 'c1', name: 'Todo' },
          { id: 'c2', name: 'Done' },
        ],
      });
      expect(toast.success).toHaveBeenCalledWith('Board updated');
      expect(navigate).toHaveBeenCalledWith(['/boards', 'b1']);
    });
  });
});
