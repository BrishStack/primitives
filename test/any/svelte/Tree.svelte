<script lang="ts">
import type { Component } from 'svelte';
import { Made, type Tree } from './tree.js';
import Self from './Tree.svelte';

// Draws what `h` made: Svelte has no function for that.
const { what, own }: { what: Tree; own: (part: unknown) => Component<object> } = $props();
const all = $derived(Array.isArray(what) ? (what as Tree[]) : [what]);
</script>

{#snippet part(Part: Component<object>, { props, children: inside }: Made)}{#if typeof inside[0] === 'function'}<Part
      {...props}>{#snippet children(given: unknown, more: unknown)}<Self
          what={(inside[0] as (...given: unknown[]) => Tree)(given, more)}
          {own}
        />{/snippet}</Part
    >{:else if inside.length}<Part {...props}><Self what={inside} {own} /></Part>{:else}<Part
      {...props}
    />{/if}{/snippet}

{#each all as one}{#if !(one instanceof Made)}{one}{:else if typeof one.type === 'string'}{#if one.children.length}<svelte:element this={one.type} {...one.props}><Self what={one.children} {own} /></svelte:element>{:else}<svelte:element this={one.type} {...one.props} />{/if}{:else}{@render part(own(one.type), one)}{/if}{/each}
