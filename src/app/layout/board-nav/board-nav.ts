import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { injectDeepestRoute } from '../../core/routing/deepest-route';
import { BoardService } from '../../core/services/board.service';
import { readJson, writeJson } from '../../core/utils/storage';
import { columnColor } from '../../features/boards/column-color';
import { Icon } from '../../shared/icon/icon';

const EXPANDED_KEY = 'kanban.boardsExpanded';

/**
 * Home and the board links, shown in the desktop sidebar and the mobile dropdown.
 * With `collapsible` (the sidebar), the Boards group folds and unfolds, the choice is
 * remembered, and the open board stays visible while folded.
 */
@Component({
  selector: 'app-board-nav',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './board-nav.html',
  styleUrl: './board-nav.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardNav {
  private readonly route = injectDeepestRoute();

  protected readonly boards = inject(BoardService).boards;

  readonly collapsible = input(false, { transform: booleanAttribute });

  /** Fires when a link is clicked, so the mobile dropdown can close. */
  readonly navigate = output<void>();

  protected readonly expanded = signal(readJson(EXPANDED_KEY, true));

  /** The boards to list, each with its color (by position in the full list). */
  protected readonly shown = computed(() => {
    const open = !this.collapsible() || this.expanded();
    const currentId = this.route().paramMap.get('boardId');

    return this.boards()
      .map((board, index) => ({ board, color: columnColor(index) }))
      .filter(({ board }) => open || board.id === currentId);
  });

  protected toggle(): void {
    this.expanded.update((open) => !open);
    writeJson(EXPANDED_KEY, this.expanded());
  }
}
