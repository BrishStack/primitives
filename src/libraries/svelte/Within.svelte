<script lang="ts">
import type { Node } from '../../internal/describe.js';
import Inner from './Inner.svelte';
import { attached, isEmpty, over, type Props, useLive } from './live.js';

// An element inside or beside a part.
const { node }: { node: Node } = $props();
// svelte-ignore state_referenced_locally
const base = (node.props ?? {}) as Props;
const read = useLive(() => base);
// svelte-ignore state_referenced_locally
const on = useLive(() => ({ isOn: node.when?.() ?? true }));
const ref = attached(base.ref as never);
const all = $derived({ ...over(read(), {}, node), ...ref });
</script>

{#if on().isOn}{#if !node.tag}<Inner all={node.inside} />{:else if isEmpty(node.tag)}<svelte:element
      this={node.tag}
      {...all}
    />{:else}<svelte:element this={node.tag} {...all}><Inner all={node.inside} /></svelte:element>{/if}{/if}
