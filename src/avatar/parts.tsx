import { createContext, type Renderable, Show, signal, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

type Status = 'loading' | 'loaded' | 'error';
const AvatarContext = createContext<{ status: () => Status; set: (s: Status) => void } | undefined>(undefined);

function useAvatar() {
  const avatar = useContext(AvatarContext);
  if (!avatar) throw new Error('@brishstack/primitives: an Avatar part must be used inside <Avatar.Root>.');
  return avatar;
}

function Root(props: PartProps<'span'>): Renderable {
  const [status, set] = signal<Status>('loading');
  return (
    <AvatarContext.Provider value={{ status, set }}>
      <Polymorphic tag="span" data-state={status()} {...props} />
    </AvatarContext.Provider>
  );
}

/** Shown once it has loaded. Give it `alt`. */
function Image(props: PartProps<'img'>): Renderable {
  const avatar = useAvatar();
  const [own, rest] = splitProps(props, ['onLoad', 'onError', 'style']);
  return (
    <Polymorphic
      tag="img"
      {...rest}
      style={`${typeof own.style === 'string' ? own.style : ''}${avatar.status() === 'loaded' ? '' : ';display:none'}`}
      onLoad={composeHandlers(own.onLoad as ((event: Event) => void) | undefined, () => avatar.set('loaded'))}
      onError={composeHandlers(own.onError as ((event: Event) => void) | undefined, () => avatar.set('error'))}
    />
  );
}

/** Shown while the image loads, and if it fails. */
function Fallback(props: PartProps<'span'>): Renderable {
  const avatar = useAvatar();
  return (
    <Show when={avatar.status() !== 'loaded'}>
      <Polymorphic tag="span" {...props} />
    </Show>
  );
}

/** A picture of a person or thing, with a stand-in. */
export const Avatar = { Root, Image, Fallback };
