// Written by `npm run angular`, from `src/components/tabs`.
import { Directive, input, output } from '@angular/core';
import { tabsParts } from '../../components/tabs/describe.js';
import { type Flag, Leaving, type Option, Piece, type Told, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsTabs]',
  providers: provides(() => TabsRoot, 'Tabs'),
})
export class TabsRoot extends Piece {
  protected readonly $of = [tabsParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof tabsParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof tabsParts, 'Root', 'onValueChange'>>();
  /** Default `'horizontal'`. */
  readonly orientation = input<Option<typeof tabsParts, 'Root', 'orientation'>>();
  /** `'automatic'` (default) selects a tab as focus reaches it; `'manual'` needs Enter or Space. */
  readonly activationMode = input<Option<typeof tabsParts, 'Root', 'activationMode'>>();
  readonly value = input<Option<typeof tabsParts, 'Root', 'value'>>();
}

/** The row (or column) of tabs. Name it with `aria-label`. */
@Directive({
  selector: '[bsTabsList]',
})
export class TabsList extends Piece {
  protected readonly $of = [tabsParts, 'List'] as const;
}

@Directive({
  selector: '[bsTabsTrigger]',
})
export class TabsTrigger extends Piece {
  protected readonly $of = [tabsParts, 'Trigger'] as const;
  readonly value = input.required<Option<typeof tabsParts, 'Trigger', 'value'>>();
  readonly disabled = input<
    Option<typeof tabsParts, 'Trigger', 'disabled'>,
    Flag<typeof tabsParts, 'Trigger', 'disabled'>
  >(undefined, { transform: toBoolean });
}

/** A panel. It is in the page only while its tab is selected. */
@Directive({
  selector: '[bsTabsContent]',
})
export class TabsContent extends Leaving {
  protected readonly $of = [tabsParts, 'Content'] as const;
  readonly value = input<Option<typeof tabsParts, 'Content', 'value'>>(undefined, { alias: 'bsTabsContent' });
}

/** Panels, of which one shows, and a tab for each. */
export const Tabs = [TabsRoot, TabsList, TabsTrigger, TabsContent] as const;
