<script lang="ts">
import type { Snippet } from 'svelte';
import type { Content, Inner } from '../../internal/describe.js';
import List from './List.svelte';
import type { Shown } from './live.js';
import Text from './Text.svelte';
import Within from './Within.svelte';

const { all }: { all: readonly Inner[] | undefined } = $props();
/** The children as they are, or what their function gave. */
const shownOf = (what: Content): Shown => {
  const shown = what.content() as (() => Shown) | Shown | undefined;
  return (typeof shown === 'function' ? shown() : shown) ?? { snippet: undefined, given: [] };
};
</script>

{#snippet shown({ snippet, given }: Shown)}{@render (snippet as Snippet<[unknown, unknown]> | undefined)?.(
    given[0],
    given[1],
  )}{/snippet}

{#each all ?? [] as what (what)}{#if typeof what === 'string'}{what}{:else if typeof what === 'function'}<Text
      read={what}
    />{:else if 'content' in what}{@render shown(shownOf(what))}{:else if 'each' in what}<List list={what} />{:else}<Within node={what} />{/if}{/each}
