import { part, single } from '../../internal/describe.js';

export interface SeparatorOptions {
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Only for looks: hidden from assistive technology. */
  decorative?: boolean | undefined;
}

const separatorProps = (user: SeparatorOptions) => ({
  get role() {
    return user.decorative ? ('none' as const) : ('separator' as const);
  },
  get 'aria-orientation'() {
    return !user.decorative && user.orientation === 'vertical' ? ('vertical' as const) : undefined;
  },
  get 'data-orientation'() {
    return user.orientation ?? 'horizontal';
  },
});
const OPTIONS = {
  own: ['orientation', 'decorative'],
  yields: ['role', 'aria-orientation', 'data-orientation'],
} as const;

/** A line, whose options come from `of`. */
export const line = <Api>(of: (api: Api, user: SeparatorOptions) => SeparatorOptions) =>
  part('div', (api: Api, user: SeparatorOptions) => ({ props: separatorProps(of(api, user)) }), OPTIONS);

/** A line between groups of content. */
export const separatorParts = single(
  'Separator',
  line((_: unknown, user) => user),
);
