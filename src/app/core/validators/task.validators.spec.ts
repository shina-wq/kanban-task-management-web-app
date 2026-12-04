import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { errorMessage } from './validation-messages';
import { notBlank, notInPast, uniqueSubtasks, uniqueTitle } from './task.validators';

// Validators are plain functions: give them a control, check the error they return.
// One test per validator, covering its valid, invalid and edge-case values.

const check = (value: string) => new FormControl(value);

describe('task validators', () => {
  it('notBlank rejects spaces only, and leaves empty values to Validators.required', () => {
    expect(notBlank(check('   '))).toEqual({ blank: true });
    expect(notBlank(check('Task'))).toBeNull();
    expect(notBlank(check(''))).toBeNull();
  });

  describe('notInPast', () => {
    beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 5, 15) })); // Today: 2026-06-15.
    afterEach(() => jest.useRealTimers());

    it('rejects past dates, but allows the saved date when editing', () => {
      expect(notInPast()(check('2026-06-14'))).toEqual({ pastDate: true });
      expect(notInPast()(check('2026-06-15'))).toBeNull(); // today
      expect(notInPast()(check(''))).toBeNull(); // no date

      const editing = notInPast(() => '2026-06-01');
      expect(editing(check('2026-06-01'))).toBeNull();
      expect(editing(check('2026-06-02'))).toEqual({ pastDate: true });
    });
  });

  it('uniqueTitle rejects a taken title, ignoring case and spaces', () => {
    const validator = uniqueTitle(() => ['Build UI']);

    expect(validator(check('  build ui '))).toEqual({ duplicate: true });
    expect(validator(check('Deploy'))).toBeNull();
    expect(validator(check(''))).toBeNull();
  });

  it('uniqueSubtasks rejects repeated titles, ignoring case and empty rows', () => {
    const rows = (...titles: string[]) =>
      new FormArray(titles.map((title) => new FormGroup({ title: check(title) })));

    expect(uniqueSubtasks(rows('Design', 'design '))).toEqual({ duplicateSubtasks: true });
    expect(uniqueSubtasks(rows('Design', 'Build'))).toBeNull();
    expect(uniqueSubtasks(rows('', ''))).toBeNull();
    expect(uniqueSubtasks(check('not an array'))).toBeNull();
  });

  it('errorMessage turns each error into a short message', () => {
    expect(errorMessage(null)).toBeNull();
    expect(errorMessage({ required: true })).toBe("Can't be empty");
    expect(errorMessage({ blank: true })).toBe("Can't be empty");
    expect(errorMessage({ maxlength: { requiredLength: 100 } })).toBe('Max 100 characters');
    expect(errorMessage({ duplicate: true })).toBe('Already exists');
    expect(errorMessage({ pastDate: true })).toBe("Can't be in the past");
    expect(errorMessage({ somethingElse: true })).toBe('Invalid value');
  });
});
