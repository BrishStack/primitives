<script lang="ts">
import { DirectionProvider } from '../../../src/libraries/svelte/index.js';
import Way from './Way.svelte';

let isTurned = $state(false);
</script>

<Way />
<DirectionProvider dir={isTurned ? 'ltr' : 'rtl'}><Way /></DirectionProvider>
<button type="button" onclick={() => (isTurned = true)}>Turn</button>
