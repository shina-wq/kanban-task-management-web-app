import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { injectDeepestRoute } from '../../core/routing/deepest-route';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';
import { countTasks } from '../../core/utils/tasks';
import { ClickOutside } from '../../shared/directives/click-outside.directive';
import { Icon } from '../../shared/icon/icon';
import { Menu } from '../../shared/menu/menu';
import { CapitalizeWordsPipe } from '../../shared/pipes/capitalize-words.pipe';
import { BoardNav } from '../board-nav/board-nav';
import { BoardSearch } from '../board-search/board-search';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    ClickOutside,
    Icon,
    Menu,
    CapitalizeWordsPipe,
    BoardSearch,
    BoardNav,
    ThemeToggle,
  ],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly auth = inject(AuthService);
  private readonly boardService = inject(BoardService);
  private readonly router = inject(Router);
  private readonly route = injectDeepestRoute();

  /** The board in the URL, if the current page belongs to one. */
  protected readonly board = computed(() => {
    const boardId = this.route().paramMap.get('boardId');
    return boardId ? this.boardService.getBoard(boardId) : undefined;
  });

  protected readonly title = computed(() => this.board()?.name ?? this.route().title ?? '');

  /** Small line under the board name, e.g. "3 columns · 17 tasks". */
  protected readonly summary = computed(() => {
    const board = this.board();
    if (!board) return '';
    return `${plural(board.columns.length, 'column')} · ${plural(countTasks(board.columns), 'task')}`;
  });

  protected readonly mobileNavOpen = signal(false);

  /** For the account section of the mobile dropdown. */
  protected readonly userName = computed(() => this.auth.user()?.name ?? '');

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
