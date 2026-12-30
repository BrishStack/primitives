import { childrenOf, describe, each, part } from '../../internal/describe.js';
import { createToaster, type ToastData, type Toaster } from './create-toaster.js';

export interface Region {
  readonly viewport: Toaster;
}
type Inside = Region & { toast: () => ToastData };

/** Short messages that leave on their own. */
export const toastParts = describe<object>()({
  name: 'Toast',
  create: createToaster,
  live: [],
  parts: {
    /** Where toasts show: a named region whose list is announced politely. Render one, early. */
    Viewport: part(
      'div',
      (
        _: unknown,
        user: {
          /** What `createToaster` gave. */
          toaster: Toaster;
          /** The name of the region. */
          label: string;
          children: (toast: ToastData) => unknown;
        },
      ) => {
        const props = Object.defineProperty(user.toaster.getViewportProps(), 'aria-label', {
          get: () => user.label,
          enumerable: true,
        }) as ReturnType<Toaster['getViewportProps']> & { readonly 'aria-label': string };
        const region: Region = {
          get viewport() {
            return user.toaster;
          },
        };
        return {
          props,
          provide: region,
          inside: [
            {
              tag: 'ol' as const,
              props: user.toaster.getListProps(),
              inside: [
                each(
                  () => user.toaster.toasts(),
                  (toast) => ({ content: () => user.children(toast) }),
                  (toast) => toast.id,
                ),
              ],
            },
          ],
        };
      },
      {
        own: ['toaster', 'label'],
        provides: 'Toast',
        yields: ['role', 'aria-label', 'tabindex', 'data-bs-live'],
      },
    ),
    Root: part(
      'li',
      ({ viewport }: Region, user: { toast: ToastData }) => {
        const toast = () => user.toast;
        const provide: Inside = { viewport, toast };
        return {
          props: viewport.getToastProps(toast),
          inside: [{ tag: 'div' as const, props: viewport.getMessageProps(toast), inside: [childrenOf(user)] }],
          provide,
        };
      },
      { own: ['toast'], within: 'Viewport', yields: ['aria-live', 'tabindex'] },
    ),
    Title: part('div', () => ({}), { within: 'Viewport' }),
    Description: part('div', () => ({}), { within: 'Viewport' }),
    Close: part('button', ({ viewport, toast }: Inside) => ({ props: viewport.getCloseProps(toast) }), {
      within: 'Viewport',
    }),
  },
});
