import { DOCUMENT, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  distinctUntilChanged,
  fromEvent,
  map,
  of,
  shareReplay,
  startWith,
} from 'rxjs';
import { readJson, writeJson } from '../utils/storage';

export type Theme = 'light' | 'dark';

/** What the user picked: a theme, or "follow the operating system". */
export type ThemePreference = Theme | 'system';

const STORAGE_KEY = 'kanban.theme';

/**
 * Light/dark theme: service-based global state.
 * A BehaviorSubject holds the user's preference (system, light or dark) and replays it to
 * every new subscriber. `theme$` is the theme actually shown: the preference, or the
 * operating system's theme when the preference is "system" (updated live if the OS changes).
 * Only this service changes the preference; everyone else reads `preference$` and `theme$`.
 * The theme is applied as `data-theme` on <html> (see styles.css); the preference is
 * remembered in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  private readonly preferenceSubject = new BehaviorSubject<ThemePreference>(
    readJson<ThemePreference>(STORAGE_KEY, 'system'),
  );

  readonly preference$ = this.preferenceSubject.asObservable();

  readonly theme$: Observable<Theme> = combineLatest([this.preference$, this.systemTheme$()]).pipe(
    map(([preference, system]) => (preference === 'system' ? system : preference)),
    distinctUntilChanged(),
    shareReplay(1),
  );

  private current: Theme = 'light';

  constructor() {
    // Keep the page in sync with the shown theme, and storage with the preference.
    this.theme$.pipe(takeUntilDestroyed()).subscribe((theme) => {
      this.current = theme;
      this.document.documentElement.dataset['theme'] = theme;
    });
    this.preference$
      .pipe(takeUntilDestroyed())
      .subscribe((preference) => writeJson(STORAGE_KEY, preference));
  }

  setPreference(preference: ThemePreference): void {
    this.preferenceSubject.next(preference);
  }

  /** Switches to the other theme from the one shown now. */
  toggle(): void {
    this.setPreference(this.current === 'light' ? 'dark' : 'light');
  }

  /** The operating system's theme, live; light if the browser can't tell us. */
  private systemTheme$(): Observable<Theme> {
    const query = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    const toTheme = (dark: boolean): Theme => (dark ? 'dark' : 'light');
    if (!query?.addEventListener) return of(toTheme(query?.matches ?? false));

    return fromEvent<MediaQueryListEvent>(query, 'change').pipe(
      map((event) => toTheme(event.matches)),
      startWith(toTheme(query.matches)),
    );
  }
}
