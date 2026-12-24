import {
  createContext,
  effect,
  onMount,
  type Renderable,
  Show,
  signal,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createTypeahead } from '../internal/typeahead.js';
import { createTreeView, type TreeViewApi } from './create-tree-view.js';

type Tree = TreeViewApi & {
  tabStop: () => string | undefined;
  setFocused: (value: string) => void;
  register: () => () => void;
};
const TreeContext = createContext<Tree | undefined>(undefined);
const LevelContext = createContext<number>(1);

export type TreeViewRootProps = PartProps<'ul'> & {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  expanded?: string[] | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
};

const itemsIn = (tree: Element): HTMLElement[] => [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')];

function Root(props: TreeViewRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'expanded',
    'defaultExpanded',
    'onExpandedChange',
    'onKeyDown',
    'ref',
  ]);
  const api = createTreeView({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    expanded: () => own.expanded,
    defaultExpanded: own.defaultExpanded,
    onExpandedChange: (next) => own.onExpandedChange?.(next),
  });
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const [element, setElement] = signal<Element | undefined>(undefined);
  const [stop, setStop] = signal<string | undefined>(undefined);
  // One item is always reachable by Tab: the focused or selected one if it shows, else the first.
  const findStop = () => {
    const root = untrack(element);
    if (!root) return;
    const keys = itemsIn(root).map((item) => item.dataset.value);
    const wanted = untrack(focused) ?? untrack(api.selected);
    setStop(wanted !== undefined && keys.includes(wanted) ? wanted : keys[0]);
  };
  onMount(findStop);
  effect(() => {
    focused();
    api.selected();
    api.expandedValues();
    items();
    queueMicrotask(findStop);
  });
  const [items, setItems] = signal(0);
  const count = (by: number) => setItems(untrack(items) + by);
  const tree: Tree = {
    ...api,
    tabStop: stop,
    setFocused,
    register() {
      count(1);
      return () => count(-1);
    },
  };
  const typeahead = createTypeahead();
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const item = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
    if (!item) return;
    const items = itemsIn(event.currentTarget as Element);
    const at = items.indexOf(item);
    const key = item.dataset.value as string;
    const open = item.getAttribute('aria-expanded');
    const rtl = getComputedStyle(item).direction === 'rtl';
    const [into, out] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    let next: HTMLElement | undefined;
    if (event.key === 'ArrowDown') next = items[at + 1];
    else if (event.key === 'ArrowUp') next = items[at - 1];
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items[items.length - 1];
    else if (event.key === into) {
      if (open === 'false') tree.setExpanded(key, true);
      else if (open === 'true') next = items[at + 1];
    } else if (event.key === out) {
      if (open === 'true') tree.setExpanded(key, false);
      else next = item.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? undefined;
    } else if (event.key === 'Enter' || event.key === ' ') tree.select(key);
    else {
      next =
        typeahead(
          items.map((i) => i.querySelector<HTMLElement>('[data-tree-label]') ?? i),
          event.key,
          item.querySelector<HTMLElement>('[data-tree-label]') ?? item,
        )?.closest<HTMLElement>('[role="treeitem"]') ?? undefined;
      if (!next) return;
    }
    event.preventDefault();
    next?.focus();
  };
  return (
    <TreeContext.Provider value={tree}>
      <Polymorphic
        tag="ul"
        role="tree"
        {...rest}
        ref={mergeRefs<HTMLElement>(own.ref as never, setElement)}
        onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
      />
    </TreeContext.Provider>
  );
}

/** A node; put nodes inside it to give it children. `label` is its text, `before` an icon beside it. */
function Item(props: PartProps<'li'> & { value: string; label: string; before?: Renderable }): Renderable {
  const tree = useContext(TreeContext);
  if (!tree) throw new Error('@brishstack/primitives: TreeView.Item must be used inside <TreeView.Root>.');
  const level = useContext(LevelContext);
  // Asking whether there are children must not build them.
  const branch = 'children' in props;
  const [own, rest] = splitProps(props, ['value', 'label', 'before', 'children', 'onClick', 'onFocus']);
  onMount(() => tree.register());
  return (
    <Polymorphic
      tag="li"
      role="treeitem"
      {...rest}
      data-value={own.value}
      aria-label={own.label}
      aria-level={level}
      aria-expanded={branch ? (tree.expanded(own.value) ? 'true' : 'false') : undefined}
      aria-selected={tree.selected() === own.value ? 'true' : 'false'}
      tabindex={tree.tabStop() === own.value ? 0 : -1}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, () => tree.setFocused(own.value))}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, (event: Event) => {
        if ((event.target as Element).closest('[role="treeitem"]') !== event.currentTarget) return;
        tree.select(own.value);
        if (branch) tree.setExpanded(own.value, !untrack(() => tree.expanded(own.value)));
        (event.currentTarget as HTMLElement).focus();
      })}
    >
      <span data-tree-row="">
        {own.before}
        <span data-tree-label="">{own.label}</span>
      </span>
      <Show when={branch && tree.expanded(own.value)}>
        {/* biome-ignore lint/a11y/useSemanticElements: a tree nests groups, not fieldsets. */}
        <ul role="group">
          <LevelContext.Provider value={level + 1}>{own.children}</LevelContext.Provider>
        </ul>
      </Show>
    </Polymorphic>
  );
}

/** A list that nests. Name `Root` with `aria-label`. */
export const TreeView = { Root, Item };
