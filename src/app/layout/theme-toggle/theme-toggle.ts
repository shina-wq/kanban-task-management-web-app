import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ThemePreference, ThemeService } from '../../core/services/theme.service';
import { Icon, IconName } from '../../shared/icon/icon';

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'system', label: 'System', icon: 'monitor' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

/**
 * Theme picker: a small segmented control (System · Light · Dark) with the current
 * choice highlighted. Icons only by default; add `labels` to show the words too.
 *
 * <app-theme-toggle />  <app-theme-toggle labels />
 */
@Component({
  selector: 'app-theme-toggle',
  imports: [Icon],
  template: `
    <div class="segmented" role="radiogroup" aria-label="Theme">
      @for (option of options; track option.value) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="preference() === option.value"
          [attr.aria-label]="labels() ? null : option.label"
          [title]="option.label"
          (click)="theme.setPreference(option.value)"
        >
          <app-icon [name]="option.icon" />
          @if (labels()) {
            <span>{{ option.label }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .segmented {
      display: flex;
      flex: 1;
      gap: 0.125rem;
      padding: 0.1875rem;
      border-radius: 999px;
      background-color: var(--bg-app);
    }

    button {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      height: 1.625rem;
      padding: 0 0.5rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: var(--font-bold);
      color: var(--text-secondary);
      transition:
        background-color var(--transition),
        color var(--transition);
    }

    button:hover {
      color: var(--text-primary);
    }

    button[aria-checked='true'] {
      background-color: var(--bg-surface);
      color: var(--text-primary);
      box-shadow:
        0 0 0 1px var(--border-card),
        0 1px 3px rgb(0 0 0 / 20%);
    }

    button[aria-checked='true'] app-icon {
      color: var(--color-purple);
    }

    app-icon {
      width: 0.875rem;
      height: 0.875rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);

  /** Show "System", "Light" and "Dark" next to the icons. */
  readonly labels = input(false, { transform: booleanAttribute });

  protected readonly options = OPTIONS;
  protected readonly preference = toSignal(this.theme.preference$, { requireSync: true });
}
