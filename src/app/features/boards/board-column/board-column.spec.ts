import { CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { makeColumn, makeTask } from '../../../../testing/test-data';
import { BoardColumn, TaskDrop } from './board-column';

describe('BoardColumn', () => {
  let fixture: ComponentFixture<BoardColumn>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(BoardColumn);
    element = fixture.nativeElement;

    fixture.componentRef.setInput(
      'column',
      makeColumn({
        name: 'Doing',
        tasks: [makeTask({ id: 't1', title: 'First' }), makeTask({ id: 't2', title: 'Second' })],
      }),
    );
    await fixture.whenStable();
  });

  it('shows the column name and its task count', () => {
    expect(element.querySelector('.name')?.textContent).toBe('Doing');
    expect(element.querySelector('.count')?.textContent).toBe('2');
  });

  it('renders one card per task, in order', () => {
    const titles = [...element.querySelectorAll('app-task-card h3')].map((h3) =>
      h3.textContent?.trim(),
    );

    expect(titles).toEqual(['First', 'Second']);
  });

  it('shows the empty state when the column has no tasks', async () => {
    fixture.componentRef.setInput('column', makeColumn({ tasks: [] }));
    await fixture.whenStable();

    expect(element.querySelectorAll('app-task-card')).toHaveLength(0);
    expect(element.querySelector('.tasks')?.classList).toContain('is-empty');
  });

  describe('dropping a task', () => {
    let dropList: CdkDropList;
    let emitted: TaskDrop[];

    /** Simulates the CDK's drop event, without a real mouse drag. */
    function drop(event: Partial<CdkDragDrop<string, string, string>>): void {
      dropList.dropped.emit(event as CdkDragDrop<string, string, string>);
    }

    beforeEach(() => {
      dropList = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);
      emitted = [];
      fixture.componentInstance.taskDropped.subscribe((value) => emitted.push(value));
    });

    it('emits the task, its new column and position', () => {
      const otherList = {} as CdkDropList;

      drop({
        item: { data: 't1' } as CdkDragDrop<string>['item'],
        container: { data: 'done' } as CdkDropList,
        previousContainer: otherList,
        previousIndex: 0,
        currentIndex: 3,
      });

      expect(emitted).toEqual([{ taskId: 't1', columnId: 'done', index: 3 }]);
    });

    it('emits nothing when the task is dropped where it was', () => {
      drop({
        item: { data: 't1' } as CdkDragDrop<string>['item'],
        container: dropList,
        previousContainer: dropList,
        previousIndex: 1,
        currentIndex: 1,
      });

      expect(emitted).toEqual([]);
    });
  });
});
