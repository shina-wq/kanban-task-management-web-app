import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';

/**
 * Full-page loading indicator, or the load error with a Try Again button, shown to a
 * logged-in user until boards have loaded from the API. It lives in the root component
 * because routes wait (in their guards) for boards, so no page renders meanwhile.
 */
@Component({
  selector: 'app-load-status',
  template: `
    @if (visible()) {
      @if (boardService.error(); as error) {
        <div class="status" role="alert">
          <p class="body-l">{{ error }}</p>
          <button type="button" class="btn btn-primary" (click)="boardService.load()">
            Try Again
          </button>
        </div>
      } @else {
        <div class="status" role="status">
          <span class="spinner" aria-hidden="true"></span>
          <p class="body-l">Loading boards…</p>
        </div>
      }
    }
  `,
  styles: `
    .status {
      position: fixed;
      inset: 0;
      /* Above the header and menus (z-index 20), which may already be on screen. */
      z-index: 30;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 1.5rem;
      padding: 1rem;
      background-color: var(--bg-app);
      color: var(--text-secondary);
      text-align: center;
    }

    .spinner {
      width: 2rem;
      height: 2rem;
      border: 3px solid var(--bg-lane);
      border-top-color: var(--color-purple);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadStatus {
  private readonly auth = inject(AuthService);
  protected readonly boardService = inject(BoardService);

  protected readonly visible = computed(
    () => this.auth.isLoggedIn() && !this.boardService.loaded(),
  );
}
