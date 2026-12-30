import { describe, part } from '../../internal/describe.js';
import { warn } from '../../internal/warn.js';
import { createDialog, type DialogApi, type DialogOptions } from './create-dialog.js';

export type DialogRootOptions = Omit<DialogOptions, 'open' | 'role' | 'initialFocus' | 'direction'> & {
  /** The open state, when you own it. */
  open?: boolean | undefined;
};

export const dialogParts = describe<DialogRootOptions>()({
  name: 'Dialog',
  create: createDialog,
  live: ['open'],
  parts: {
    // The trigger's id is not referenced by any ARIA attribute, so one you set wins.
    Trigger: part('button', (dialog: DialogApi) => ({ props: dialog.getTriggerProps() }), { yields: ['id'] }),
    Overlay: part(
      'div',
      (dialog: DialogApi) => ({
        props: dialog.getOverlayProps(),
        when: () => dialog.open() && dialog.modal(),
        leaves: true,
      }),
      { portal: true },
    ),
    Content: part(
      'div',
      (dialog: DialogApi) => ({
        props: Object.defineProperty(dialog.getContentProps(), 'dir', {
          get: dialog.dir,
          enumerable: true,
        }) as ReturnType<DialogApi['getContentProps']> & { readonly dir: 'rtl' | undefined },
        when: () => dialog.open(),
        leaves: true,
      }),
      { portal: true, yields: ['dir'] },
    ),
    Title: part('h2', (dialog: DialogApi) => ({ props: dialog.getTitleProps() })),
    Description: part('p', (dialog: DialogApi) => ({ props: dialog.getDescriptionProps() })),
    Close: part(
      'button',
      (dialog: DialogApi, user: { children?: unknown }) => {
        const hasText = () => user.children !== undefined && user.children !== null && user.children !== false;
        warn(
          !hasText() && !dialog.labels?.close,
          'Dialog.Close has no text and no labels.close, so it has no accessible name.',
        );
        return {
          props: {
            ...dialog.getCloseProps(),
            get 'aria-label'() {
              return hasText() ? undefined : dialog.labels?.close;
            },
          },
        };
      },
      { yields: ['aria-label'] },
    ),
  },
});
