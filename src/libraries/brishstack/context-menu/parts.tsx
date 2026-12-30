import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type ContextMenuRootOptions, contextMenuParts } from '../../../components/context-menu/describe.js';

export type ContextMenuRootProps = ContextMenuRootOptions & { children?: Renderable };

/** A menu opened on an area by right-click or the menu key. Give `Content` an `aria-label`. */
export const ContextMenu = brishParts(contextMenuParts);
