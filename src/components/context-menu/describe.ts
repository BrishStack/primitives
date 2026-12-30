import { describe, part } from '../../internal/describe.js';
import { menuParts } from '../menu/describe.js';
import { type ContextMenuApi, createContextMenu } from './create-context-menu.js';

export interface ContextMenuRootOptions {
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

/** A menu opened on an area by right-click or the menu key. Give `Content` an `aria-label`. */
export const contextMenuParts = describe<ContextMenuRootOptions>()({
  name: 'ContextMenu',
  family: 'Menu',
  create: createContextMenu,
  live: ['open'],
  parts: {
    /** The area that has the menu: right-click, Shift+F10, the menu key or a long touch opens it. */
    Trigger: part('div', (context: ContextMenuApi) => ({ props: context.getTriggerProps() })),
    ...menuParts,
  },
});
