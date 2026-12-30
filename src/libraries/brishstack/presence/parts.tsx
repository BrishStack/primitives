import { Show, type Renderable } from '@brishstack/js';
import { createPresence, type PresenceApi } from '../../../internal/presence.js';

/**
 * Renders what `children` returns while `present` holds, and until its exit animation has ended.
 * `children` receives the `ref` to put on the animated element, and the `state` for `data-state`.
 */
export function Presence(props: { present: boolean; children: (api: PresenceApi) => Renderable }): Renderable {
  const api = createPresence(() => props.present);
  return <Show when={api.mounted()}>{props.children(api)}</Show>;
}
