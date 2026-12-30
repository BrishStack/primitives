<script lang="ts">
import { signal, untrack } from '@brishstack/signals';
import { type Component, onMount, type Snippet } from 'svelte';
import type { AnyPart, Around } from '../../internal/describe.js';
import { createPresence } from '../../internal/presence.js';
import Inner from './Inner.svelte';
import { attached, give, isEmpty, over, type Props, quietly, toBody, useLive, useMade } from './live.js';

interface Given {
  part: AnyPart;
  api: unknown;
  user: Props;
  view: Props;
  around: Around;
  family: string;
}
const given: Given = $props();
// Only `user` changes, and that by itself.
// svelte-ignore state_referenced_locally
const { part, api, user, view, around, family } = given;
const id = $props.id();
const { drawn, presence, setDrawn } = useMade(id, () => {
  const drawn = part.draw(api, view, around);
  const { when, leaves } = drawn;
  const [isDrawn, setDrawn] = signal(!!when && untrack(when));
  // It looks for an exit animation, and so must hear of the end after Svelte has drawn it.
  const presence = when && leaves ? createPresence(isDrawn) : undefined;
  return { drawn, presence, setDrawn };
});
if (drawn.provide !== undefined) give(part.provides ?? family, drawn.provide);
const base = (drawn.props ?? {}) as Props;
const read = useLive(() => base);
const status = useLive(() => ({
  isOn: drawn.when?.() ?? true,
  isShown: presence ? presence.mounted() : (drawn.when?.() ?? true),
}));
// The page of a server has nothing of what is elsewhere on it.
let inBrowser = $state(!part.portal);
onMount(() => {
  inBrowser = true;
});
$effect(() => {
  const { isOn } = status();
  quietly(() => setDrawn(!!isOn));
});
const isHere = $derived(!!(status().isShown || (presence && status().isOn)) && inBrowser);
const own = base.ref as ((el: HTMLElement | undefined) => void) | undefined;
const ref = attached((el) => {
  presence?.ref(el);
  own?.(el);
});
const as = $derived((user.as ?? part.tag) as string | Component<Props>);
const As = $derived(as as Component<Props>);
const all = $derived({
  ...(as === 'button' && { type: 'button' }),
  ...over(read(), user, part, [...(part.own ?? []), 'as', 'render', 'children', 'before']),
  ...ref,
});
</script>

<!-- A list of what is inside, in place of the children. -->
{#snippet inside()}{#if drawn.inside}<Inner all={drawn.inside} />{:else}{@render (
      user.children as Snippet | undefined
    )?.()}{/if}{/snippet}

{#snippet element()}{#if user.render}{@render (user.render as Snippet<[Props]>)(all)}{:else if typeof as !==
    'string'}<As {...all}>{@render inside()}</As>{:else if isEmpty(as)}<svelte:element
      this={as}
      {...all}
    />{:else}<svelte:element this={as} {...all}>{@render inside()}</svelte:element>{/if}{/snippet}

{#if isHere}{#if !part.tag}{@render inside()}{:else if part.portal}<div
      data-bs-portal=""
      {@attach toBody}
    >{@render element()}</div>{:else}{@render element()}{/if}{/if}{#if drawn.after}<Inner all={drawn.after} />{/if}
