/** Short random id, e.g. "3f9a1c2e". */
export function createId(): string {
  return crypto.randomUUID().slice(0, 8);
}
