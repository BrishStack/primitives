import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import type { AccordionItemOptions } from '../../../components/accordion/create-accordion.js';
import { type AccordionRootOptions, accordionParts } from '../../../components/accordion/describe.js';

export type AccordionRootProps = PartProps<'div'> & AccordionRootOptions;
export type AccordionItemProps = PartProps<'div'> & AccordionItemOptions;

/** A stack of sections that show and hide. */
export const Accordion = brishParts(accordionParts);
