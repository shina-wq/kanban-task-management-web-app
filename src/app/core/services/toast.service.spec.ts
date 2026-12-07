import { ToastService } from './toast.service';

describe('ToastService', () => {
  let toast: ToastService;

  beforeEach(() => {
    // Fake timers: setTimeout waits for jest.advanceTimersByTime(), not the real clock,
    // so a 4-second timeout is tested instantly.
    jest.useFakeTimers();
    toast = new ToastService();
  });

  afterEach(() => jest.useRealTimers());

  it('shows a success toast and hides it after 4 seconds', () => {
    toast.success('Task created');
    expect(toast.current()).toMatchObject({ message: 'Task created', kind: 'success' });

    jest.advanceTimersByTime(3999);
    expect(toast.current()).not.toBeNull();

    jest.advanceTimersByTime(1);
    expect(toast.current()).toBeNull();
  });

  it('keeps errors on screen longer: 6 seconds', () => {
    toast.error('Save failed');

    jest.advanceTimersByTime(5999);
    expect(toast.current()?.kind).toBe('error');

    jest.advanceTimersByTime(1);
    expect(toast.current()).toBeNull();
  });

  it('restarts the timer when a new toast replaces the old one', () => {
    toast.success('First');
    jest.advanceTimersByTime(3000);

    toast.success('Second');
    jest.advanceTimersByTime(3000); // 6s after the first: the first timer must not close the second.

    expect(toast.current()?.message).toBe('Second');
    jest.advanceTimersByTime(1000);
    expect(toast.current()).toBeNull();
  });

  it('dismiss() hides the toast at once and cancels its timer', () => {
    toast.success('Task created');

    toast.dismiss();

    expect(toast.current()).toBeNull();
    expect(jest.getTimerCount()).toBe(0);
  });

  it("runAction() closes the toast, then runs the toast's action", () => {
    const run = jest.fn(() => expect(toast.current()).toBeNull());
    toast.ask('Move to Done?', { label: 'Move', run });

    toast.runAction();

    expect(run).toHaveBeenCalledTimes(1);
  });

  it('gives every toast a new id', () => {
    toast.success('One');
    const firstId = toast.current()?.id;
    toast.success('Two');

    expect(toast.current()?.id).not.toBe(firstId);
  });
});
