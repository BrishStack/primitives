<script lang="ts">
import { Tabs } from '../../../src/libraries/svelte/index.js';

let names = $state(['a', 'b']);
</script>

<button id="change" onclick={() => (names = ['x', 'a'])}>change</button>
<Tabs.Root defaultValue="a">
  <Tabs.List>{#each names as name}<Tabs.Trigger value={name}>{name}</Tabs.Trigger>{/each}</Tabs.List>
  {#each names as name}<Tabs.Content value={name}>Panel {name}</Tabs.Content>{/each}
</Tabs.Root>
