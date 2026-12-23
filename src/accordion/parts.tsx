import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { createCollapsible } from '../collapsible/create-collapsible.js';
import { Collapsible, CollapsibleContext } from '../collapsible/parts.js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { COLLECTION, ITEM, onRovingKey } from '../internal/roving.js';
import { type AccordionApi, type AccordionOptions, createAccordion } from './create-accordion.js';

const AccordionContext = createContext<AccordionApi | undefined>(undefined);
const ItemContext = createContext<{ value: string; trigger: string } | undefined>(undefined);

function useItem() {
  const accordion = useContext(AccordionContext);
  const item = useContext(ItemContext);
  if (!accordion || !item) {
    throw new Error('@brishstack/primitives: this Accordion part must be used inside <Accordion.Item>.');
  }
  return { accordion, item };
}

export type AccordionRootProps = PartProps<'div'> &
  Omit<AccordionOptions, 'value'> & { value?: string | string[] | undefined };

function Root(props: AccordionRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'type',
    'value',
    'defaultValue',
    'onValueChange',
    'collapsible',
    'disabled',
    'children',
  ]);
  const accordion = createAccordion({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    get type() {
      return own.type;
    },
    get collapsible() {
      return own.collapsible;
    },
    get disabled() {
      return own.disabled;
    },
  });
  return (
    <AccordionContext.Provider value={accordion}>
      <Polymorphic tag="div" {...rest} {...{ [COLLECTION]: '' }}>
        {own.children}
      </Polymorphic>
    </AccordionContext.Provider>
  );
}

export type AccordionItemProps = PartProps<'div'> & { value: string; disabled?: boolean | undefined };

function Item(props: AccordionItemProps): Renderable {
  const accordion = useContext(AccordionContext);
  if (!accordion) throw new Error('@brishstack/primitives: Accordion.Item must be used inside <Accordion.Root>.');
  const [own, rest] = splitProps(props, ['value', 'disabled', 'children']);
  const api = createCollapsible({
    open: () => accordion.isOpen(own.value),
    onOpenChange: (open) => accordion.setOpen(own.value, open),
    get disabled() {
      return own.disabled || accordion.disabled();
    },
  });
  return (
    <CollapsibleContext.Provider value={api}>
      <ItemContext.Provider value={{ value: own.value, trigger: api.ids.trigger }}>
        <Polymorphic tag="div" {...rest} {...api.getRootProps()}>
          {own.children}
        </Polymorphic>
      </ItemContext.Provider>
    </CollapsibleContext.Provider>
  );
}

/** The heading around a trigger. Use `as` to set the level the page needs. */
function Header(props: PartProps<'h3'>): Renderable {
  return <Polymorphic tag="h3" {...props} />;
}

function Trigger(props: PartProps<'button'>): Renderable {
  const { accordion, item } = useItem();
  const [own, rest] = splitProps(props, ['onKeyDown']);
  return (
    <Collapsible.Trigger
      {...rest}
      {...{ [ITEM]: '' }}
      id={item.trigger}
      aria-disabled={accordion.locked(item.value) ? 'true' : undefined}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          onRovingKey(event, { orientation: 'vertical' });
        },
      )}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const { item } = useItem();
  return <Collapsible.Content role="region" aria-labelledby={item.trigger} {...props} />;
}

/** A stack of sections that show and hide. */
export const Accordion = { Root, Item, Header, Trigger, Content };
