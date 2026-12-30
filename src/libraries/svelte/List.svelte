<script lang="ts">
import { memo } from '@brishstack/signals';
import type { Each } from '../../internal/describe.js';
import Item from './Item.svelte';
import { useLive, useMade } from './live.js';

const { list }: { list: Each } = $props();
const id = $props.id();
// Kept, as it is a new list each time it is read.
// svelte-ignore state_referenced_locally
const items = useMade(id, () => memo(() => [...list.each()]));
const live = useLive(() => ({ items: items() }));
</script>

{#each live().items as unknown[] as item, at (list.key?.(item, at) ?? at)}{#key item}<Item
      {list}
      {item}
      {at}
    />{/key}{/each}
