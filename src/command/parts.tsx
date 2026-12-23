import { createContext, onMount, type Renderable, Show, signal, splitProps, untrack, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type CommandApi, type CommandEntry, type CommandOptions, createCommand } from './create-command.js';

const CommandContext = createContext<(CommandApi & { listId: string; label: () => string }) | undefined>(undefined);
/** False once something is typed and no item matches it, whether these items filter or the app's own do. */
const found = (command: CommandApi) =>
  command.entries().some(command.matches) || (!command.entries().length && !command.query());
const GroupContext = createContext<((entry: CommandEntry) => () => void) | undefined>(undefined);

function useCommand() {
  const command = useContext(CommandContext);
  if (!command) throw new Error('@brishstack/primitives: a Command part must be used inside <Command.Root>.');
  return command;
}

function Root(props: PartProps<'div'> & CommandOptions & { label: string }): Renderable {
  const [own, rest] = splitProps(props, ['label', 'filter']);
  const command = createCommand({
    get filter() {
      return own.filter;
    },
  });
  const ids = createIds('list');
  return (
    <CommandContext.Provider value={{ ...command, listId: ids.list, label: () => own.label }}>
      <Polymorphic tag="div" {...rest} />
    </CommandContext.Provider>
  );
}

function Input(props: PartProps<'input'>): Renderable {
  const command = useCommand();
  const [own, rest] = splitProps(props, ['onInput', 'onKeyDown']);
  return (
    <Polymorphic
      tag="input"
      type="text"
      role="combobox"
      aria-label={command.label()}
      autocomplete="off"
      spellcheck="false"
      {...rest}
      aria-expanded={found(command) ? 'true' : 'false'}
      aria-controls={command.listId}
      aria-autocomplete="list"
      aria-activedescendant={command.active()?.id}
      prop:value={command.query()}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, (event: Event) =>
        command.setQuery((event.currentTarget as HTMLInputElement).value),
      )}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          // Enter while composing text (Bangla, Japanese, ...) ends the composition, not the command.
          if (event.isComposing) return;
          if (event.key === 'ArrowDown') command.move(1);
          else if (event.key === 'ArrowUp') command.move(-1);
          else if (event.key === 'Enter') untrack(command.active)?.element()?.click();
          else return;
          event.preventDefault();
        },
      )}
    />
  );
}

function List(props: PartProps<'div'>): Renderable {
  const command = useCommand();
  return (
    <Polymorphic
      tag="div"
      role="listbox"
      aria-label={command.label()}
      {...props}
      id={command.listId}
      hidden={!found(command)}
    />
  );
}

function Item(
  props: Omit<PartProps<'div'>, 'onSelect'> & {
    value: string;
    keywords?: string[] | undefined;
    disabled?: boolean | undefined;
    onSelect?: ((value: string) => void) | undefined;
  },
): Renderable {
  const command = useCommand();
  const group = useContext(GroupContext);
  const [own, rest] = splitProps(props, [
    'value',
    'keywords',
    'disabled',
    'onSelect',
    'ref',
    'onClick',
    'onPointerMove',
    'onPointerDown',
  ]);
  const ids = createIds('item');
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  const entry: CommandEntry = {
    id: ids.item,
    value: own.value,
    keywords: own.keywords,
    disabled: () => Boolean(own.disabled),
    element: () => untrack(element),
  };
  onMount(() => {
    const out = group?.(entry);
    const gone = command.register(entry);
    return () => {
      gone();
      out?.();
    };
  });
  const active = () => command.active()?.id === ids.item;
  const compose = (user: unknown, mine: (event: never) => void) =>
    composeHandlers(user as ((event: Event) => void) | undefined, mine as (event: Event) => void);
  return (
    <Polymorphic
      tag="div"
      role="option"
      {...rest}
      id={ids.item}
      hidden={!command.matches(entry)}
      aria-selected={active() ? 'true' : 'false'}
      aria-disabled={own.disabled ? 'true' : undefined}
      data-highlighted={active() ? '' : undefined}
      ref={mergeRefs<HTMLElement>(own.ref as never, setElement)}
      onClick={compose(own.onClick, () => {
        if (!own.disabled) own.onSelect?.(own.value);
      })}
      onPointerMove={compose(own.onPointerMove, () => {
        if (!own.disabled) command.highlight(ids.item);
      })}
      // The focus stays in the input.
      onPointerDown={compose(own.onPointerDown, (event: PointerEvent) => event.preventDefault())}
    />
  );
}

/** Items under a heading; hidden when none of them match. */
function Group(props: PartProps<'div'> & { heading: string }): Renderable {
  const command = useCommand();
  const [own, rest] = splitProps(props, ['heading', 'children']);
  const ids = createIds('heading');
  const [members, setMembers] = signal<CommandEntry[]>([]);
  const register = (entry: CommandEntry) => {
    setMembers([...untrack(members), entry]);
    return () => setMembers(untrack(members).filter((other) => other !== entry));
  };
  return (
    <GroupContext.Provider value={register}>
      <Polymorphic
        tag="div"
        role="group"
        aria-labelledby={ids.heading}
        {...rest}
        hidden={members().length > 0 && !members().some(command.matches)}
      >
        <div id={ids.heading} data-command-heading="" role="presentation">
          {own.heading}
        </div>
        {own.children}
      </Polymorphic>
    </GroupContext.Provider>
  );
}

/** Shown, and read out, when nothing matches. Put it beside `List`, not inside it. */
function Empty(props: PartProps<'div'>): Renderable {
  const command = useCommand();
  const [own, rest] = splitProps(props, ['children']);
  return (
    <Polymorphic tag="div" role="status" {...rest}>
      <Show when={!found(command)}>{own.children}</Show>
    </Polymorphic>
  );
}

/** A command palette's list. Put it in a `Dialog` to open it over the page. */
export const Command = { Root, Input, List, Item, Group, Empty };
