import { makeBoard, makeColumn, makeTask } from '../../../testing/test-data';
import { Board, Column, Task } from '../models/board.model';
import { flowConfidence, suggestMove } from './auto-move';

/** A board with columns of these names; column ids are the names in lowercase. */
function boardOf(...names: string[]): Board {
  return makeBoard({
    columns: names.map((name) => makeColumn({ id: name.toLowerCase(), name })),
  });
}

/** A task with `done` of `total` subtasks checked. */
function taskWith(done: number, total: number): Task {
  return makeTask({
    subtasks: Array.from({ length: total }, (_, i) => ({ title: `S${i}`, isCompleted: i < done })),
  });
}

/** Where the task should go: the target column's id, or null to stay put. */
function moveFrom(board: Board, columnId: string, task: Task): string | null {
  const column = board.columns.find((c) => c.id === columnId) as Column;
  return suggestMove(board, column, task)?.column.id ?? null;
}

describe('flowConfidence', () => {
  it.each([
    [['Todo', 'Doing', 'Done'], 'sure'],
    [['To-Do', 'In Progress', 'DONE'], 'sure'], // Case, spaces and punctuation don't matter.
    [['Backlog', 'Review'], 'unsure'], // Only the start looks like a flow.
    [['Ideas', 'Shipped'], 'unsure'], // Only the end looks like a flow.
    [['Now', 'Next', 'Later'], 'none'],
    [['Done'], 'none'], // One column can't be a flow.
  ])('%j → %s', (names, expected) => {
    expect(flowConfidence(boardOf(...names))).toBe(expected);
  });
});

describe('suggestMove', () => {
  const board = boardOf('Todo', 'Doing', 'Done');

  it('moves a task to Done when all its subtasks are done', () => {
    expect(moveFrom(board, 'doing', taskWith(2, 2))).toBe('done');
  });

  it('moves a started task from Todo to Doing', () => {
    expect(moveFrom(board, 'todo', taskWith(1, 2))).toBe('doing');
  });

  it('moves a task back from Done to Doing when a subtask is unchecked', () => {
    expect(moveFrom(board, 'done', taskWith(1, 2))).toBe('doing');
  });

  it('moves a task back to Todo when no subtask is done', () => {
    expect(moveFrom(board, 'doing', taskWith(0, 2))).toBe('todo');
  });

  it('picks the column named like "in progress", not just the second one', () => {
    const custom = boardOf('Todo', 'Review', 'In Progress', 'Done');

    expect(moveFrom(custom, 'todo', taskWith(1, 2))).toBe('in progress');
  });

  it('moves from Done back to Todo when there is no middle column', () => {
    expect(moveFrom(boardOf('Todo', 'Done'), 'done', taskWith(1, 2))).toBe('todo');
  });

  it('keeps the task where it is when it is already in the right column', () => {
    expect(moveFrom(board, 'doing', taskWith(1, 2))).toBeNull();
    expect(moveFrom(board, 'todo', taskWith(0, 2))).toBeNull();
  });

  it('never moves tasks without subtasks, or on boards that are not a flow', () => {
    expect(moveFrom(board, 'todo', taskWith(0, 0))).toBeNull();
    expect(moveFrom(boardOf('Now', 'Next', 'Later'), 'now', taskWith(2, 2))).toBeNull();
  });

  it('reports how sure it is, so unsure moves can be asked first', () => {
    const unsure = boardOf('Backlog', 'Review');
    const column = unsure.columns[0];

    expect(suggestMove(board, board.columns[1], taskWith(2, 2))?.confidence).toBe('sure');
    expect(suggestMove(unsure, column, taskWith(2, 2))?.confidence).toBe('unsure');
  });
});
