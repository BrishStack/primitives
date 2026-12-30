<script lang="ts">
import { belongs, type Description, type Nested } from '../../internal/describe.js';
import { type Props, take, useLive, useMade, useOptions } from './live.js';
import Root from './Root.svelte';

// A part that is the `Root` of another component, with some of its props given by this one.
const given: { piece: Nested; name: string; family: string; user: Props } = $props();
// svelte-ignore state_referenced_locally
const { piece, name, family, user } = given;
const id = $props.id();
const api = take(family);
belongs(name, piece, api);
const [view, tell] = useOptions(user);
$effect.pre(() => tell()());
const ours = useMade(id, () => piece.give(api, view) as Props);
const live = useLive(() => ours);
const both = new Proxy(user, {
  get: (_, key: string) => (key in ours ? live()[key] : user[key]),
  has: (_, key) => key in ours || key in user,
  ownKeys: () => [...new Set([...Reflect.ownKeys(user), ...Object.keys(ours)])],
  getOwnPropertyDescriptor: (_, key: string) => {
    if (!(key in ours)) {
      const own = Reflect.getOwnPropertyDescriptor(user, key);
      return own && { ...own, configurable: true };
    }
    return { get: () => live()[key], enumerable: true, configurable: true };
  },
});
</script>

<Root of={piece.of as Description<object, Record<never, never>>} user={both} />
