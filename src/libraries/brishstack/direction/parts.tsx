import { LocaleContext, useLocale } from '../internal/locale.js';
import { type Renderable, splitProps, useContext } from '@brishstack/js';
import { DirectionContext } from '../internal/direction-context.js';
import type { Direction } from '../../../internal/direction.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

/** The direction set by the nearest `DirectionProvider`. */
export const useDirection = (): Direction => useContext(DirectionContext)?.() ?? 'ltr';

/**
 * Sets `dir` on its element, and tells portalled content that has no trigger (a dialog opened from
 * code) which way to lay out. `locale` is the default for the dates and numbers inside.
 */
export function DirectionProvider(
  props: PartProps<'div'> & { dir: Direction; locale?: string | undefined },
): Renderable {
  const [own, rest] = splitProps(props, ['dir', 'locale']);
  const locale = useLocale(() => own.locale);
  return (
    <DirectionContext.Provider value={() => own.dir}>
      <LocaleContext.Provider value={locale}>
        <Polymorphic tag="div" {...rest} dir={own.dir} />
      </LocaleContext.Provider>
    </DirectionContext.Provider>
  );
}
