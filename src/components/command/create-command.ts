import { signal, untrack } from '@brishstack/signals';
import { createIds } from '../../internal/ids.js';
import { whileThere } from '../../internal/while-there.js';

export interface CommandEntry {
  id: string;
  value: string;
  keywords?: string[] | undefined;
  disabled: () => boolean;
  element: () => HTMLElement | undefined;
}

export interface CommandItemOptions {
  value: string;
  /** Other words that find it, such as `["mail"]` for "Message". */
  keywords?: string[] | undefined;
  disabled?: boolean | undefined;
  onSelect?: ((value: string) => void) | undefined;
}

export interface CommandOptions {
  /** The accessible name of the input and of the list. */
  label?: string | undefined;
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

  /** False once something is typed and no item matches it, whether these items filter or the app's own do. */
  const found = () => entries().some(matches) || (!entries().length && !query());
  const setQuery = (next: string) => {
    setRawQuery(next);
    setHighlighted(undefined);
  };
  const move = (by: 1 | -1) => {
    const list = untrack(reachable);
    const at = list.findIndex((entry) => entry.id === untrack(active)?.id);
    const next = list[Math.min(Math.max(at + by, 0), list.length - 1)];
    if (!next) return;
    setHighlighted(next.id);
    next.element()?.scrollIntoView?.({ block: 'nearest' });
  };
  const register = (entry: CommandEntry) => {
    setEntries([...untrack(entries), entry]);
    return () => setEntries(untrack(entries).filter((other) => other !== entry));
  };
  const ids = createIds('list');
  return {
    query,
    setQuery,
    entries,
    matches,
    found,
    active,
    highlight: setHighlighted,
    move,
    register,
    getInputProps() {
      return {
        type: 'text',
        role: 'combobox' as const,
        get 'aria-label'() {
          return options.label;
        },
        autocomplete: 'off',
        spellcheck: 'false' as const,
        get 'aria-expanded'() {
          return found() ? ('true' as const) : ('false' as const);
        },
        'aria-controls': ids.list,
        'aria-autocomplete': 'list' as const,
        get 'aria-activedescendant'() {
          return active()?.id;
        },
        get value() {
          return query();
        },
        onInput: (event: Event) => setQuery((event.currentTarget as HTMLInputElement).value),
        onKeyDown: (event: KeyboardEvent) => {
          // Enter while composing text (Bangla, Japanese, ...) ends the composition, not the command.
          if (event.isComposing) return;
          if (event.key === 'ArrowDown') move(1);
          else if (event.key === 'ArrowUp') move(-1);
          else if (event.key === 'Enter') untrack(active)?.element()?.click();
          else return;
          event.preventDefault();
        },
      };
    },
    getListProps() {
      return {
        role: 'listbox' as const,
        get 'aria-label'() {
          return options.label;
        },
        id: ids.list,
        get hidden() {
          return !found();
        },
      };
    },
    /** One action. `group` is what `createGroup` gave, for an item in one. */
    getItemProps(item: CommandItemOptions, group?: { register: (entry: CommandEntry) => () => void }) {
      const { item: id } = createIds('item');
      const [element, setElement] = signal<HTMLElement | undefined>(undefined);
      const entry: CommandEntry = {
        id,
        value: item.value,
        keywords: item.keywords,
        disabled: () => Boolean(item.disabled),
        element: () => untrack(element),
      };
      const isActive = () => active()?.id === id;
      return {
        role: 'option' as const,
        id,
        get hidden() {
          // Its text is there to match only once the element is.
          element();
          return !matches(entry);
        },
        get 'aria-selected'() {
          return isActive() ? ('true' as const) : ('false' as const);
        },
        get 'aria-disabled'() {
          return item.disabled ? ('true' as const) : undefined;
        },
        get 'data-highlighted'() {
          return isActive() ? '' : undefined;
        },
        ref: whileThere((el) => {
          setElement(el);
          const undo = [group?.register(entry), register(entry)];
          return () => {
            setElement(undefined);
            for (const fn of undo.reverse()) fn?.();
          };
        }),
        onClick: () => {
          if (!item.disabled) item.onSelect?.(item.value);
        },
        onPointerMove: () => {
          if (!item.disabled) setHighlighted(id);
        },
        // The focus stays in the input.
        onPointerDown: (event: PointerEvent) => event.preventDefault(),
      };
    },
    /** Items under a heading; hidden when none of them match. */
    createGroup() {
      const { heading } = createIds('heading');
      const [members, setMembers] = signal<CommandEntry[]>([]);
      return {
        register(entry: CommandEntry) {
          setMembers([...untrack(members), entry]);
          return () => setMembers(untrack(members).filter((other) => other !== entry));
        },
        getProps() {
          return {
            role: 'group' as const,
            'aria-labelledby': heading,
            get hidden() {
              return members().length > 0 && !members().some(matches);
            },
          };
        },
        getHeadingProps() {
          return { id: heading, 'data-command-heading': '', role: 'presentation' as const };
        },
      };
    },
  };
}
