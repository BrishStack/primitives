<script lang="ts">
import { useDirection } from '../../../src/libraries/svelte/index.js';

const way = useDirection();
</script>

<i>{way()}</i>
