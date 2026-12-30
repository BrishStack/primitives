import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import type { AccordionItemOptions } from './create-accordion.js';
import { type AccordionRootOptions, accordionParts } from './describe.js';

export type AccordionRootProps = PartProps<'div'> & AccordionRootOptions;
export type AccordionItemProps = PartProps<'div'> & AccordionItemOptions;

/** A stack of sections that show and hide. */
export const Accordion = brishParts(accordionParts);
