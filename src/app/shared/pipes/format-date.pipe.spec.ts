import { FormatDatePipe } from './format-date.pipe';

// A pure pipe is a plain class with no dependencies: no TestBed needed.
describe('FormatDatePipe', () => {
  const pipe = new FormatDatePipe();
  const thisYear = new Date().getFullYear();

  it('formats a date from another year with the year', () => {
    expect(pipe.transform('2099-03-15')).toBe('Mar 15, 2099');
  });

  it('leaves the year out for dates this year', () => {
    expect(pipe.transform(`${thisYear}-03-05`)).toBe('Mar 5');
  });

  it.each([
    ['empty', ''],
    ['null', null],
    ['undefined', undefined],
    ['not a date', 'tomorrow'],
    ['the wrong format', '15/03/2099'],
    ['a date that does not exist', '2099-02-30'],
  ])('returns "" for %s input', (_, input) => {
    expect(pipe.transform(input)).toBe('');
  });

  it('is pure: the same input always gives the same output', () => {
    expect(pipe.transform('2099-12-25')).toBe(pipe.transform('2099-12-25'));
  });
});
