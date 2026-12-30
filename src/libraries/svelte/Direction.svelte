<script lang="ts">
import type { DirectionProviderProps } from './direction.js';
import { DIRECTION, give, LOCALE, type Props, take, useOptions } from './live.js';

// Read where it is used: `$props()` gives each as it is now.
// svelte-ignore state_referenced_locally
const given: DirectionProviderProps = $props();
// svelte-ignore state_referenced_locally
const [view, tell] = useOptions(given as unknown as Props);
$effect.pre(() => tell()());
const around = take(LOCALE) as (() => string | undefined) | undefined;
give(DIRECTION, () => view.dir);
give(LOCALE, () => view.locale ?? around?.());
const { locale: _, children, ...rest } = $derived(given);
</script>

<div {...rest}>{@render children?.()}</div>
