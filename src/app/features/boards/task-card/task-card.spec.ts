import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { makeTask } from '../../../../testing/test-data';
import { Task } from '../../../core/models/board.model';
import { TaskCard } from './task-card';

describe('TaskCard', () => {
  let fixture: ComponentFixture<TaskCard>;
  let element: HTMLElement;

  async function render(task: Task): Promise<void> {
    fixture.componentRef.setInput('task', task);
    await fixture.whenStable();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(TaskCard);
    element = fixture.nativeElement;
  });

  it('shows the task title', async () => {
    await render(makeTask({ title: 'Build UI' }));

    expect(element.querySelector('h3')?.textContent).toContain('Build UI');
  });

  it('says "No subtasks" when the task has none', async () => {
    await render(makeTask({ subtasks: [] }));

    expect(element.textContent).toContain('No subtasks');
  });

  it('shows how many subtasks are done', async () => {
    await render(
      makeTask({
        subtasks: [
          { title: 'One', isCompleted: true },
          { title: 'Two', isCompleted: false },
          { title: 'Three', isCompleted: true },
        ],
      }),
    );

    expect(element.textContent).toContain('2 of 3 subtasks');
  });

  it('shows the due date only when the task has one', async () => {
    await render(makeTask());
    expect(element.querySelector('app-due-date')).toBeNull();

    await render(makeTask({ dueDate: '2099-01-15' }));
    expect(element.querySelector('time')?.getAttribute('datetime')).toBe('2099-01-15');
  });

  it('links to the task', async () => {
    await render(makeTask({ id: 'abc' }));

    expect(element.querySelector('a')?.getAttribute('href')).toBe('/tasks/abc');
  });

  // Snapshot: the first run saves the rendered HTML in __snapshots__/; later runs fail if it
  // changes. Review the diff: if the change is intended, update it with `npx jest -u`.
  it('renders the same markup as before (snapshot)', async () => {
    await render(
      makeTask({
        id: 't1',
        title: 'Build UI',
        subtasks: [
          { title: 'Header', isCompleted: true },
          { title: 'Cards', isCompleted: false },
        ],
        dueDate: '2099-01-15', // Far in the future, so the snapshot never turns "overdue".
      }),
    );

    expect(element).toMatchSnapshot();
  });

  it('updates when the task input changes', async () => {
    await render(makeTask({ title: 'Old title' }));
    await render(makeTask({ title: 'New title', subtasks: [{ title: 'A', isCompleted: true }] }));

    expect(element.textContent).toContain('New title');
    expect(element.textContent).toContain('1 of 1 subtasks');
  });
});
