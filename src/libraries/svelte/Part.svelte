<script lang="ts">
import { type AnyPart, belongs, isItem } from '../../internal/describe.js';
import { type Props, take, useAround, useOptions } from './live.js';
import Piece from './Piece.svelte';

const given: { piece: AnyPart; name: string; family: string; near: string | undefined; user: Props } = $props();
// svelte-ignore state_referenced_locally
const { piece, name, family, near, user } = given;
const api = take(family);
belongs(name, piece, api);
const [view, tell] = useOptions(user);
$effect.pre(() => tell()());
const around = useAround(near);
</script>

{#key isItem(piece) ? user.value : undefined}<Piece part={piece} {api} {user} {view} {around} {family} />{/key}
