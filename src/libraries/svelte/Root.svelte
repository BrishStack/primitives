<script lang="ts">
import type { Snippet } from 'svelte';
import { type AnyPart, type Description, optionsOf } from '../../internal/describe.js';
import { give, type Props, useAround, useMade, useOptions } from './live.js';
import Piece from './Piece.svelte';

const given: { of: Description<object, Record<never, never>>; user: Props } = $props();
// svelte-ignore state_referenced_locally
const { of, user } = given;
const { live, create, near, name, family = name } = of;
const root = of.root as AnyPart | undefined;
const id = $props.id();
const [view, tell] = useOptions(user);
$effect.pre(() => tell()());
const around = useAround(near);
const api = useMade(id, () => create(optionsOf(live, view, around)) as unknown);
give(family, api);
</script>

{#if root}<Piece part={root} {api} {user} {view} {around} {family} />{:else}{@render (
    user.children as Snippet | undefined
  )?.()}{/if}
