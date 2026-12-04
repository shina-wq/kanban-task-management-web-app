import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ClickOutside } from '../../shared/directives/click-outside.directive';
import { Icon } from '../../shared/icon/icon';
import { CapitalizeWordsPipe } from '../../shared/pipes/capitalize-words.pipe';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

/**
 * The signed-in user at the bottom of the sidebar. Clicking it opens a small
 * menu upward, so it never covers the board links: theme, Settings, then Log Out.
 */
@Component({
  selector: 'app-account-menu',
  imports: [RouterLink, ClickOutside, Icon, CapitalizeWordsPipe, ThemeToggle],
  template: `
    <div class="wrap" (appClickOutside)="open.set(false)">
      @if (open()) {
        <div id="account-menu" class="menu" role="menu" (click)="open.set(false)">
          <div class="profile">
            <span class="avatar avatar-lg" aria-hidden="true">{{ name().charAt(0) }}</span>
            <span class="profile-name">{{ name() | capitalizeWords }}</span>
          </div>
          <div class="divider" role="separator"></div>
          <!-- Picking a theme keeps the menu open, so the change can be seen. -->
          <div class="theme-row" (click)="$event.stopPropagation()">
            <span>Theme</span>
            <app-theme-toggle />
          </div>
          <a class="menu-item" role="menuitem" routerLink="/settings">
            <app-icon name="settings" />
            Settings
          </a>
          <div class="divider" role="separator"></div>
          <button type="button" class="menu-item" role="menuitem" (click)="logout()">
            <app-icon name="log-out" />
            Log Out
          </button>
        </div>
      }

      <button
        type="button"
        class="trigger"
        aria-haspopup="menu"
        aria-controls="account-menu"
        [attr.aria-expanded]="open()"
        (click)="open.update((isOpen) => !isOpen)"
      >
        <span class="avatar" aria-hidden="true">{{ name().charAt(0) }}</span>
        <span class="name">{{ name() | capitalizeWords }}</span>
        <app-icon [name]="open() ? 'chevron-down' : 'chevron-up'" class="chevron" />
      </button>
    </div>
  `,
  styles: `
    .wrap {
      position: relative;
    }

    .trigger {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
      padding: 0.375rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      color: var(--text-secondary);
      transition:
        background-color var(--transition),
        color var(--transition);
    }

    .trigger:hover,
    .trigger[aria-expanded='true'] {
      background-color: var(--bg-hover);
      color: var(--text-primary);
    }

    .name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: left;
    }

    .chevron {
      flex-shrink: 0;
      width: 0.625rem;
      height: 0.4375rem;
    }

    .menu {
      position: absolute;
      bottom: calc(100% + 0.375rem);
      left: 0;
      right: 0;
      z-index: 20;
      display: grid;
      gap: 0.125rem;
      padding: 0.375rem;
      border: 1px solid var(--border-card);
      border-radius: var(--radius-md);
      background-color: var(--bg-surface);
      box-shadow: var(--shadow-popover);
      transform-origin: bottom left;
      animation: menu-in 120ms ease-out;
    }

    .profile {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0.625rem;
    }

    .profile-name {
      overflow: hidden;
      font-size: 0.875rem;
      font-weight: var(--font-bold);
      color: var(--text-primary);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .theme-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.25rem 0.25rem 0.25rem 0.625rem;
      font-size: 0.8125rem;
      color: var(--text-primary);
    }

    .divider {
      height: 1px;
      margin: 0.25rem 0.375rem;
      background-color: var(--border-card);
    }

    @keyframes menu-in {
      from {
        opacity: 0;
        transform: scale(0.96) translateY(4px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountMenu {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly name = computed(() => this.auth.user()?.name ?? '');
  protected readonly open = signal(false);

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
