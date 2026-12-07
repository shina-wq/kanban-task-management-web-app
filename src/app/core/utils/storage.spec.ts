import { readJson, removeItem, writeJson } from './storage';

describe('storage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.restoreAllMocks());

  it('writes, reads and removes JSON values', () => {
    writeJson('key', { name: 'Ana' });
    expect(readJson('key', null)).toEqual({ name: 'Ana' });

    removeItem('key');
    expect(readJson('key', 'fallback')).toBe('fallback');
  });

  it('returns the fallback for saved text that is not JSON', () => {
    localStorage.setItem('key', '{broken');

    expect(readJson('key', 'fallback')).toBe('fallback');
  });

  it('keeps working when storage is unavailable (e.g. private mode)', () => {
    const blocked = () => {
      throw new Error('Storage is disabled');
    };
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);

    expect(readJson('key', 'fallback')).toBe('fallback');
    expect(() => writeJson('key', 1)).not.toThrow();
    expect(() => removeItem('key')).not.toThrow();
  });
});
