<script lang="ts">
import { useLive } from './live.js';

const { read }: { read: () => string | undefined } = $props();
// svelte-ignore state_referenced_locally
const live = useLive(() => ({ text: read() }));
</script>

{live().text ?? ''}
