import { onMount, type Renderable, splitProps } from '@brishstack/js';
import { createFocusScope, type FocusScopeOptions } from '../internal/focus.js';
import { mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

export type FocusScopeProps = {
  /** Keep Tab and focus inside. */
  trapped?: boolean | undefined;
  /** Put focus back where it was when the scope ends. Default: yes. */
  restoreFocus?: boolean | undefined;
  initialFocus?: FocusScopeOptions['initialFocus'];
  onOpenAutoFocus?: FocusScopeOptions['onOpenAutoFocus'];
  onCloseAutoFocus?: FocusScopeOptions['onCloseAutoFocus'];
  children?: Renderable;
} & PartProps<'div'>;

/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
export function FocusScope(props: FocusScopeProps): Renderable {
  const [own, rest] = splitProps(props, [
    'trapped',
    'restoreFocus',
    'initialFocus',
    'onOpenAutoFocus',
    'onCloseAutoFocus',
    'ref',
  ]);
  let node: HTMLElement | undefined;
  onMount(() =>
    createFocusScope({
      node: () => node,
      trapped: () => own.trapped ?? false,
      restoreFocus: own.restoreFocus ?? true,
      initialFocus: own.initialFocus,
      onOpenAutoFocus: own.onOpenAutoFocus,
      onCloseAutoFocus: own.onCloseAutoFocus,
    }),
  );
  const ref = mergeRefs<HTMLElement>((el) => {
    node = el;
  }, own.ref as never);
  return <Polymorphic tag="div" tabindex={-1} {...rest} ref={ref} />;
}
