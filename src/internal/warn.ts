import { DEV } from '@brishstack/signals/internal';

const seen = new Set<string>();

/**
 * A development warning for a misuse, printed once per message. `DEV` follows the `development`
 * export condition, so a production build says nothing.
 */
export function warn(condition: boolean, message: string): void {
  if (!DEV || !condition || seen.has(message)) return;
  seen.add(message);
  console.warn(`@brishstack/primitives: ${message}`);
}
