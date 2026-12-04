import { Pipe, PipeTransform } from '@angular/core';

/**
 * Capitalizes the first letter of each word, for display: "ada lovelace" → "Ada Lovelace",
 * "jean-luc" → "Jean-Luc". The rest of each word is left as typed, so "McDonald" stays
 * "McDonald" (Angular's `titlecase` pipe would lowercase it to "Mcdonald").
 *
 * {{ user.name | capitalizeWords }}
 */
@Pipe({ name: 'capitalizeWords' })
export class CapitalizeWordsPipe implements PipeTransform {
  transform(text: string | null | undefined): string {
    return (text ?? '').replace(
      /(^|[\s-])(\S)/g,
      (_, before, letter) => before + letter.toUpperCase(),
    );
  }
}
