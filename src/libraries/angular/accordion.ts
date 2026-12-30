// Written by `npm run angular`, from `src/components/accordion`.
import { Directive, input, output } from '@angular/core';
import { accordionParts } from '../../components/accordion/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsAccordion]',
  providers: provides(() => AccordionRoot, 'Accordion'),
})
export class AccordionRoot extends Piece {
  protected readonly $of = [accordionParts, 'Root'] as const;
  /** `'single'` keeps at most one item open. Default. */
  readonly type = input<Option<typeof accordionParts, 'Root', 'type'>>();
  readonly defaultValue = input<Option<typeof accordionParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof accordionParts, 'Root', 'onValueChange'>>();
  /** For `single`: whether the open item can be closed. */
  readonly collapsible = input<
    Option<typeof accordionParts, 'Root', 'collapsible'>,
    Flag<typeof accordionParts, 'Root', 'collapsible'>
  >(undefined, { transform: toBoolean });
  readonly disabled = input<
    Option<typeof accordionParts, 'Root', 'disabled'>,
    Flag<typeof accordionParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  readonly value = input<Option<typeof accordionParts, 'Root', 'value'>>();
}

@Directive({
  selector: '[bsAccordionItem]',
  providers: provides(() => AccordionItem, 'Accordion'),
})
export class AccordionItem extends Piece {
  protected readonly $of = [accordionParts, 'Item'] as const;
  readonly value = input.required<Option<typeof accordionParts, 'Item', 'value'>>();
  readonly disabled = input<
    Option<typeof accordionParts, 'Item', 'disabled'>,
    Flag<typeof accordionParts, 'Item', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** The heading around a trigger. Use `as` to set the level the page needs. */
@Directive({
  selector: '[bsAccordionHeader]',
})
export class AccordionHeader extends Piece {
  protected readonly $of = [accordionParts, 'Header'] as const;
}

@Directive({
  selector: '[bsAccordionTrigger]',
})
export class AccordionTrigger extends Piece {
  protected readonly $of = [accordionParts, 'Trigger'] as const;
}

@Directive({
  selector: '[bsAccordionContent]',
})
export class AccordionContent extends Leaving {
  protected readonly $of = [accordionParts, 'Content'] as const;
}

/** A stack of sections that show and hide. */
export const Accordion = [AccordionRoot, AccordionItem, AccordionHeader, AccordionTrigger, AccordionContent] as const;
