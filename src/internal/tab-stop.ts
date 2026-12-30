import { signal, untrack } from '@brishstack/signals';

interface Entry {
  value: string;
  disabled?: (() => boolean) | undefined;
  element?: Element | undefined;
}

const inPageOrder = (a: Entry, b: Entry): number =>
  a.element && b.element && a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;

/**
 * Which item of a group Tab reaches. There is always one while any item is enabled: the first
 * `preferred` value that is present and enabled, else the first enabled item on the page.
 */
export function createTabStop() {
  const [entries, setEntries] = signal<Entry[]>([]);
  return {
    register(value: string, disabled?: () => boolean, element?: Element): () => void {
      const entry = { value, disabled, element };
      setEntries([...untrack(entries), entry]);
      return () => setEntries(untrack(entries).filter((other) => other !== entry));
    },
    stop(...preferred: (string | undefined)[]): string | undefined {
      const all = entries();
      // Used without elements, such as on a server: what is preferred is all there is to go on.
      if (!all.length) return preferred.find((value) => value !== undefined);
      const enabled = all.filter((entry) => !entry.disabled?.());
      const wanted = preferred.find((value) => enabled.some((entry) => entry.value === value));
      return wanted ?? enabled.sort(inPageOrder)[0]?.value;
    },
  };
}
