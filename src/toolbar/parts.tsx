import { createContext, onMount, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { Separator } from '../separator/parts.js';
import { createToolbar, type ToolbarApi, type ToolbarOptions } from './create-toolbar.js';

const ToolbarContext = createContext<(ToolbarApi & { orientation: () => 'horizontal' | 'vertical' }) | undefined>(
  undefined,
);

function useToolbar() {
  const toolbar = useContext(ToolbarContext);
  if (!toolbar) throw new Error('@brishstack/primitives: a Toolbar part must be used inside <Toolbar.Root>.');
  return toolbar;
}

function Root(props: PartProps<'div'> & ToolbarOptions): Renderable {
  const [own, rest] = splitProps(props, ['orientation', 'loop', 'children']);
  const toolbar = createToolbar({
    get orientation() {
      return own.orientation;
    },
    get loop() {
      return own.loop;
    },
  });
  return (
    <ToolbarContext.Provider value={{ ...toolbar, orientation: () => own.orientation ?? 'horizontal' }}>
      <Polymorphic tag="div" {...rest} {...toolbar.getRootProps()}>
        {own.children}
      </Polymorphic>
    </ToolbarContext.Provider>
  );
}

function Control(props: Record<string, unknown> & { tag: string }): Renderable {
  const toolbar = useToolbar();
  const [own, rest] = splitProps(props, ['disabled', 'onFocus', 'onKeyDown', 'ref']);
  const item = toolbar.createItem(() => Boolean(own.disabled));
  let element: HTMLElement | undefined;
  onMount(() => item.register(element));
  return (
    <Polymorphic
      tag={props.tag}
      {...rest}
      {...item.props}
      ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
        element = el;
      })}
      disabled={own.disabled}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, item.props.onFocus)}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, item.props.onKeyDown)}
    />
  );
}

function Button(props: PartProps<'button'>): Renderable {
  return <Control tag="button" type="button" {...(props as Record<string, unknown>)} />;
}

function Link(props: PartProps<'a'>): Renderable {
  return <Control tag="a" {...(props as Record<string, unknown>)} />;
}

/** A line between groups: it runs across the toolbar. */
function ToolbarSeparator(props: PartProps<'div'>): Renderable {
  const toolbar = useToolbar();
  return <Separator orientation={toolbar.orientation() === 'horizontal' ? 'vertical' : 'horizontal'} {...props} />;
}

/** Controls grouped in one tab stop. Name it with `aria-label`. */
export const Toolbar = { Root, Button, Link, Separator: ToolbarSeparator };
