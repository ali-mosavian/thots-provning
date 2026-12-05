// What was thrown, in words. An error thrown inside a frame is no Error of this page, so it is known by its message.
export function reason(thrown: unknown): string {
  const known = typeof thrown == 'object' && thrown != null && 'message' in thrown;
  return known ? String(thrown.message) : String(thrown);
}
