import { TestBed } from '@angular/core/testing';
import { Theme, ThemeService } from './theme.service';

describe('ThemeService', () => {
  const html = document.documentElement;

  beforeEach(() => {
    localStorage.clear();
    delete html.dataset['theme'];
  });

  afterEach(() => {
    // jsdom has no matchMedia; some tests add one.
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  /** The latest theme from `theme$` (a BehaviorSubject replays it at once). */
  function current(service: ThemeService): Theme | undefined {
    let theme: Theme | undefined;
    service.theme$.subscribe((value) => (theme = value)).unsubscribe();
    return theme;
  }

  it('starts light when nothing is saved and the system has no preference', () => {
    const service = TestBed.inject(ThemeService);

    expect(current(service)).toBe('light');
    expect(html.dataset['theme']).toBe('light');
  });

  it("follows the system's dark preference on a first visit", () => {
    window.matchMedia = jest.fn(() => ({ matches: true }) as MediaQueryList);

    expect(current(TestBed.inject(ThemeService))).toBe('dark');
  });

  it('uses the saved theme over the system preference', () => {
    window.matchMedia = jest.fn(() => ({ matches: true }) as MediaQueryList);
    localStorage.setItem('kanban.theme', JSON.stringify('light'));

    expect(current(TestBed.inject(ThemeService))).toBe('light');
  });

  it('toggles the theme, applies it to the page and saves it', () => {
    const service = TestBed.inject(ThemeService);

    service.toggle();

    expect(current(service)).toBe('dark');
    expect(html.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('kanban.theme')).toBe('"dark"');

    service.toggle();
    expect(current(service)).toBe('light');
  });
});
