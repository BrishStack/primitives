import { signal, untrack } from '@brishstack/signals';

export interface CommandEntry {
  id: string;
  value: string;
  keywords?: string[] | undefined;
  disabled: () => boolean;
  element: () => HTMLElement | undefined;
}

export interface CommandOptions {
  /** Whether an item shows for what is typed. By default: its text, value or keywords contain it. */
  filter?: ((query: string, value: string, keywords: string[], text: string) => boolean) | undefined;
}

export type CommandApi = ReturnType<typeof createCommand>;

const contains = (query: string, value: string, keywords: string[], text: string) =>
  [text, value, ...keywords].some((word) => word.toLocaleLowerCase().includes(query.toLocaleLowerCase()));

/** A list of actions narrowed by typing, with one highlighted while the focus stays in the input. */
export function createCommand(options: CommandOptions = {}) {
  const [query, setRawQuery] = signal('');
  const [entries, setEntries] = signal<CommandEntry[]>([]);
  const [highlighted, setHighlighted] = signal<string | undefined>(undefined);

  const matches = (entry: CommandEntry) =>
    !query() ||
    (options.filter ?? contains)(
      query(),
      entry.value,
      entry.keywords ?? [],
      entry.element()?.textContent?.trim() ?? '',
    );
  /** The items that can be highlighted, in page order. */
  const reachable = () =>
    entries()
      .filter((entry) => !entry.disabled() && matches(entry))
      .sort((a, b) => {
        const [x, y] = [a.element(), b.element()];
        return x && y && x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
      });
  const active = () => {
    const list = reachable();
    return list.find((entry) => entry.id === highlighted()) ?? list[0];
  };

  return {
    query,
    setQuery(next: string) {
      setRawQuery(next);
      setHighlighted(undefined);
    },
    entries,
    matches,
    active,
    highlight: setHighlighted,
    move(by: 1 | -1) {
      const list = untrack(reachable);
      const at = list.findIndex((entry) => entry.id === untrack(active)?.id);
      const next = list[Math.min(Math.max(at + by, 0), list.length - 1)];
      if (!next) return;
      setHighlighted(next.id);
      next.element()?.scrollIntoView?.({ block: 'nearest' });
    },
    register(entry: CommandEntry) {
      setEntries([...untrack(entries), entry]);
      return () => setEntries(untrack(entries).filter((other) => other !== entry));
    },
  };
}
