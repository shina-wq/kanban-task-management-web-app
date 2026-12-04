import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { errorMessage } from './validation-messages';
import { notBlank, notInPast, uniqueSubtasks, uniqueTitle } from './task.validators';

// Validators are plain functions: give them a control, check the error they return.

describe('notBlank', () => {
  it.each([
    ['spaces only', '   ', { blank: true }],
    ['text', 'Task', null],
    ['empty (left to Validators.required)', '', null],
  ])('%s → %j', (_, value, expected) => {
    expect(notBlank(new FormControl(value))).toEqual(expected);
  });
});

describe('notInPast', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 5, 15) })); // Today: 2026-06-15.
  afterEach(() => jest.useRealTimers());

  it('rejects a past date and accepts today, a future date or no date', () => {
    const validator = notInPast();

    expect(validator(new FormControl('2026-06-14'))).toEqual({ pastDate: true });
    expect(validator(new FormControl('2026-06-15'))).toBeNull();
    expect(validator(new FormControl('2026-07-01'))).toBeNull();
    expect(validator(new FormControl(''))).toBeNull();
  });

  it("allows the task's saved date when editing, even if it has passed", () => {
    const validator = notInPast(() => '2026-06-01');

    expect(validator(new FormControl('2026-06-01'))).toBeNull();
    expect(validator(new FormControl('2026-06-02'))).toEqual({ pastDate: true });
  });
});

describe('uniqueTitle', () => {
  const validator = uniqueTitle(() => ['Build UI', 'Write tests']);

  it('rejects a taken title, ignoring case and spaces', () => {
    expect(validator(new FormControl('  build ui '))).toEqual({ duplicate: true });
  });

  it('accepts a new title or an empty one', () => {
    expect(validator(new FormControl('Deploy'))).toBeNull();
    expect(validator(new FormControl(''))).toBeNull();
  });
});

describe('uniqueSubtasks', () => {
  const rows = (...titles: string[]) =>
    new FormArray(titles.map((title) => new FormGroup({ title: new FormControl(title) })));

  it('rejects two subtasks with the same title, ignoring case', () => {
    expect(uniqueSubtasks(rows('Design', 'design '))).toEqual({ duplicateSubtasks: true });
  });

  it('accepts different titles, and ignores empty rows', () => {
    expect(uniqueSubtasks(rows('Design', 'Build'))).toBeNull();
    expect(uniqueSubtasks(rows('', ''))).toBeNull();
  });

  it('does nothing on a control that is not a FormArray', () => {
    expect(uniqueSubtasks(new FormControl('x'))).toBeNull();
  });
});

describe('errorMessage', () => {
  it.each([
    [null, null],
    [{ required: true }, "Can't be empty"],
    [{ blank: true }, "Can't be empty"],
    [{ maxlength: { requiredLength: 100 } }, 'Max 100 characters'],
    [{ duplicate: true }, 'Already exists'],
    [{ pastDate: true }, "Can't be in the past"],
    [{ somethingElse: true }, 'Invalid value'],
  ])('%j → %j', (errors, message) => {
    expect(errorMessage(errors)).toBe(message);
  });
});
