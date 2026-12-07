import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Board, Task } from '../../models/board.model';

// All the events that can happen to boards, columns, tasks, and subtasks.
// Actions.
export const BoardsActions = createActionGroup({
  source: 'Boards',
  events: {
    // Loading (handled by effects)
    Load: emptyProps(),
    'Load Success': props<{ boards: Board[] }>(),
    'Load Failure': props<{ error: string }>(),

    // Saving a change to the API (handled by effects)
    'Save Success': emptyProps(),
    'Save Failure': props<{ error: string }>(),

    // Boards. Create Board is dispatched after the server has saved it (with its new id).
    'Create Board': props<{ board: Board }>(),
    'Update Board': props<{
      boardId: string;
      name: string;
      columns: { id: string; name: string }[];
    }>(),
    'Delete Board': props<{ boardId: string }>(),

    // Tasks
    'Create Task': props<{ boardId: string; columnId: string; task: Task }>(),
    'Update Task': props<{ boardId: string; columnId: string; task: Task }>(),
    'Delete Task': props<{ boardId: string; taskId: string }>(),
    'Toggle Subtask': props<{ boardId: string; taskId: string; subtaskIndex: number }>(),
    'Move Task': props<{ boardId: string; taskId: string; toColumnId: string; toIndex?: number }>(),
  },
});
