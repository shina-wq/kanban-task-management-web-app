import { Board, Column, Task } from '../app/core/models/board.model';

/** Small builders for test data: pass only the fields a test cares about. */

export function makeTask(overrides: Partial<Task> = {}): Task {
  return { id: 'task-1', title: 'Write tests', description: '', subtasks: [], ...overrides };
}

export function makeColumn(overrides: Partial<Column> = {}): Column {
  return { id: 'todo', name: 'Todo', tasks: [], ...overrides };
}

export function makeBoard(overrides: Partial<Board> = {}): Board {
  return { id: 'board-1', name: 'Platform Launch', columns: [], ...overrides };
}
