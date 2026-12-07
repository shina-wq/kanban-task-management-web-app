import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DueDate } from './due-date';

describe('DueDate', () => {
  let fixture: ComponentFixture<DueDate>;

  beforeEach(() => {
    // Freeze "today" at June 15, 2026, so the results don't depend on when tests run.
    jest.useFakeTimers({ now: new Date(2026, 5, 15) });
    fixture = TestBed.createComponent(DueDate);
  });

  afterEach(() => jest.useRealTimers());

  /** Renders the component; detectChanges() renders at once, without waiting on (fake) timers. */
  function render(date: string, completed = false): HTMLElement {
    fixture.componentRef.setInput('date', date);
    fixture.componentRef.setInput('completed', completed);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('time');
  }

  /** The visible text, with the template's line breaks collapsed. */
  function text(element: HTMLElement): string {
    return element.textContent!.replace(/\s+/g, ' ').trim();
  }

  it('marks a past date as overdue', () => {
    const time = render('2026-06-14');

    expect(text(time)).toBe('Overdue · Jun 14');
    expect(time.classList).toContain('overdue');
  });

  it('says "Due today" for today', () => {
    const time = render('2026-06-15');

    expect(text(time)).toBe('Due today');
    expect(time.classList).toContain('today');
  });

  it('shows a future date plainly, with the year if it is not this year', () => {
    expect(text(render('2026-06-20'))).toBe('Due Jun 20');
    expect(text(render('2027-01-02'))).toBe('Due Jan 2, 2027');
  });

  it('never shows a completed task as overdue', () => {
    const time = render('2026-06-01', true);

    expect(text(time)).toBe('Due Jun 1');
    expect(time.classList).not.toContain('overdue');
  });

  it('keeps the date in the datetime attribute for screen readers', () => {
    expect(render('2026-06-20').getAttribute('datetime')).toBe('2026-06-20');
  });
});
