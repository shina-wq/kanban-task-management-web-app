import { ComponentFixture, TestBed } from '@angular/core/testing';
import { makeColumn } from '../../../../testing/test-data';
import { TaskDraft } from '../../../core/models/board.model';
import { TaskForm } from './task-form';

const EMPTY_DRAFT: TaskDraft = {
  title: '',
  description: '',
  subtasks: [],
  columnId: 'todo',
  dueDate: '',
};

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let element: HTMLElement;
  let submitted: TaskDraft[];

  async function render(initialValue: TaskDraft, takenTitles: string[] = []): Promise<void> {
    fixture = TestBed.createComponent(TaskForm);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('initialValue', initialValue);
    fixture.componentRef.setInput('statuses', [
      makeColumn({ id: 'todo', name: 'Todo' }),
      makeColumn({ id: 'done', name: 'Done' }),
    ]);
    fixture.componentRef.setInput('takenTitles', takenTitles);
    fixture.componentRef.setInput('submitLabel', 'Create Task');

    submitted = [];
    fixture.componentInstance.submitted.subscribe((draft) => submitted.push(draft));
    await fixture.whenStable();
  }

  function field<T extends HTMLElement = HTMLInputElement>(selector: string): T {
    return element.querySelector(selector) as T;
  }

  /** Types into a field the way a user does: new value, then an input event. */
  async function type(selector: string, value: string): Promise<void> {
    const input = field(selector);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit(): Promise<void> {
    field<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();
  }

  it('starts empty, with the submit label it was given', async () => {
    await render(EMPTY_DRAFT);

    expect(field('#task-title').value).toBe('');
    expect(field<HTMLSelectElement>('#task-status').value).toBe('todo');
    expect(field('button[type="submit"]').textContent).toContain('Create Task');
  });

  it('is filled in from the initial value when editing', async () => {
    await render({
      ...EMPTY_DRAFT,
      title: 'Existing task',
      subtasks: [
        { title: 'Step one', isCompleted: false },
        { title: 'Step two', isCompleted: true },
      ],
      columnId: 'done',
    });

    expect(field('#task-title').value).toBe('Existing task');
    expect(element.querySelectorAll('.form-row')).toHaveLength(2);
    expect(field<HTMLSelectElement>('#task-status').value).toBe('done');
  });

  it('shows an error and emits nothing when the title is empty', async () => {
    await render(EMPTY_DRAFT);

    await submit();

    expect(field('#task-title-error').textContent).toContain("Can't be empty");
    expect(submitted).toEqual([]);
  });

  it('rejects a title already used on the board', async () => {
    await render(EMPTY_DRAFT, ['Duplicate']);

    await type('#task-title', 'Duplicate');
    await submit();

    expect(field('#task-title-error').textContent).toContain('Already exists');
    expect(submitted).toEqual([]);
  });

  it('emits the draft when the form is valid', async () => {
    await render(EMPTY_DRAFT);

    await type('#task-title', 'New task');
    await type('#task-description', 'Some details');
    await submit();

    expect(submitted).toEqual([{ ...EMPTY_DRAFT, title: 'New task', description: 'Some details' }]);
  });

  it('adds and removes subtask rows', async () => {
    await render(EMPTY_DRAFT);
    const addButton = [...element.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Add New Subtask'),
    )!;

    addButton.click();
    addButton.click();
    await fixture.whenStable();
    expect(element.querySelectorAll('.form-row')).toHaveLength(2);

    field<HTMLButtonElement>('[aria-label="Remove subtask 1"]').click();
    await fixture.whenStable();
    expect(element.querySelectorAll('.form-row')).toHaveLength(1);
    expect(fixture.componentInstance.isDirty()).toBe(true);
  });
});
