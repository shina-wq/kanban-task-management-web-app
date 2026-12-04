import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AccountMenu } from '../account-menu/account-menu';
import { BoardNav } from '../board-nav/board-nav';

/**
 * Persistent sidebar (tablet and desktop): board links on top;
 * the account menu (with the theme picker) at the bottom.
 */
@Component({
  selector: 'app-sidebar',
  imports: [AccountMenu, BoardNav],
  template: `
    <nav aria-label="Boards">
      <app-board-nav collapsible />
    </nav>

    <div class="footer">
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
