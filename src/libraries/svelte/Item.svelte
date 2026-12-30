<script lang="ts">
import { signal } from '@brishstack/signals';
import type { Each } from '../../internal/describe.js';
import Inner from './Inner.svelte';
import { quietly, useMade } from './live.js';

const { list, item, at }: { list: Each; item: unknown; at: number } = $props();
const id = $props.id();
// svelte-ignore state_referenced_locally
const [place, setPlace] = signal(at);
// svelte-ignore state_referenced_locally
const what = useMade(id, () => list.draw(item, place));
$effect.pre(() => {
  const now = at;
  quietly(() => setPlace(now));
});
</script>

<Inner all={[what]} />
