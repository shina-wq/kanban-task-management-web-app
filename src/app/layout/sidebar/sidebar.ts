import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AccountMenu } from '../account-menu/account-menu';
import { BoardNav } from '../board-nav/board-nav';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

/**
 * Persistent sidebar (tablet and desktop): board links on top;
 * the theme toggle and the account menu at the bottom.
 */
@Component({
  selector: 'app-sidebar',
  imports: [AccountMenu, BoardNav, ThemeToggle],
  template: `
    <nav aria-label="Boards">
      <app-board-nav />
    </nav>

    <div class="footer">
      <app-theme-toggle />
      <app-account-menu />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 0 1.25rem;
      overflow-y: auto;
      background-color: var(--bg-surface);
      border-right: 1px solid var(--border);
    }

    .footer {
      display: grid;
      gap: 0.75rem;
      margin: 0 0.75rem;
    }

    @media (min-width: 1200px) {
      .footer {
        margin: 0 1rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {}
