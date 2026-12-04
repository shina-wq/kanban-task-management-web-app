import { Pipe, PipeTransform } from '@angular/core';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats an ISO date for display: "2027-03-15" → "Mar 15, 2027" ("Mar 15" in the
 * current year). Empty or invalid input gives "".
 *
 * Built from the parts, not `new Date("2027-03-15")`, which is read as UTC midnight
 * and can show the day before in timezones west of UTC.
 *
 * {{ task.dueDate | formatDate }}
 */
@Pipe({ name: 'formatDate' })
export class FormatDatePipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    const match = ISO_DATE.exec(iso ?? '');
    if (!match) return '';

    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    // Rejects dates that don't exist, e.g. "2027-02-30" (which Date would roll over to March 2).
    if (date.getMonth() !== month - 1 || date.getDate() !== day) return '';

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year === new Date().getFullYear() ? undefined : 'numeric',
    });
  }
}
