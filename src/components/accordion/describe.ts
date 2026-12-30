import { describe, part } from '../../internal/describe.js';
import {
  type AccordionApi,
  type AccordionItemOptions,
  type AccordionOptions,
  createAccordion,
} from './create-accordion.js';

export type AccordionRootOptions = Omit<AccordionOptions, 'value'> & { value?: string | string[] | undefined };

type Inside = { item: ReturnType<AccordionApi['createItem']> };

/** A stack of sections that show and hide. */
export const accordionParts = describe<AccordionRootOptions>()({
  name: 'Accordion',
  create: createAccordion,
  live: ['value'],
  root: part('div', (accordion: AccordionApi, _: AccordionRootOptions) => ({ props: accordion.getRootProps() }), {
    own: ['type', 'value', 'defaultValue', 'onValueChange', 'collapsible', 'disabled'],
  }),
  parts: {
    Item: part(
      'div',
      (accordion: AccordionApi, user: AccordionItemOptions) => {
        const item = accordion.createItem(user);
        return { props: item.getRootProps(), provide: { ...accordion, item } };
      },
      { own: ['value', 'disabled'] },
    ),
    /** The heading around a trigger. Use `as` to set the level the page needs. */
    Header: part('h3', () => ({})),
    Trigger: part('button', ({ item }: Inside) => ({ props: item.getTriggerProps() }), { within: 'Item' }),
    Content: part(
      'div',
      ({ item }: Inside) => ({ props: item.getContentProps(), when: () => item.open(), leaves: true }),
      { within: 'Item', yields: ['role', 'aria-labelledby'] },
    ),
  },
});
