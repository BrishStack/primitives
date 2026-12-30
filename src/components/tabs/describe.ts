import { describe, part } from '../../internal/describe.js';
import { createTabs, type TabsApi, type TabsOptions } from './create-tabs.js';

export type TabsRootOptions = Omit<TabsOptions, 'value'> & { value?: string | undefined };

export const tabsParts = describe<TabsRootOptions>()({
  name: 'Tabs',
  create: createTabs,
  live: ['value'],
  root: part('div', (tabs: TabsApi, _: TabsRootOptions) => ({ props: tabs.getRootProps() }), {
    own: ['value', 'defaultValue', 'onValueChange', 'orientation', 'activationMode'],
  }),
  parts: {
    /** The row (or column) of tabs. Name it with `aria-label`. */
    List: part('div', (tabs: TabsApi) => ({ props: tabs.getListProps() })),
    Trigger: part(
      'button',
      (tabs: TabsApi, user: { value: string; disabled?: boolean | undefined }) => ({
        props: tabs.getTriggerProps(user.value, () => Boolean(user.disabled)),
      }),
      { own: ['value', 'disabled'] },
    ),
    /** A panel. It is in the page only while its tab is selected. */
    Content: part(
      'div',
      (tabs: TabsApi, user: { value: string }) => ({
        props: tabs.getContentProps(user.value),
        when: () => tabs.selected(user.value),
      }),
      { own: ['value'] },
    ),
  },
});
