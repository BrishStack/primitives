import { styleText } from '../internal/style.js';
import { createContext, type Renderable, Show, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type AvatarApi, createAvatar } from './create-avatar.js';

const AvatarContext = createContext<AvatarApi | undefined>(undefined);

function useAvatar() {
  const avatar = useContext(AvatarContext);
  if (!avatar) throw new Error('@brishstack/primitives: an Avatar part must be used inside <Avatar.Root>.');
  return avatar;
}

function Root(props: PartProps<'span'>): Renderable {
  const avatar = createAvatar();
  return (
    <AvatarContext.Provider value={avatar}>
      <Polymorphic tag="span" data-state={avatar.status()} {...props} />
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
      style={`${styleText(own.style)}${avatar.status() === 'loaded' ? '' : ';display:none'}`}
      onLoad={composeHandlers(own.onLoad as ((event: Event) => void) | undefined, () => avatar.setStatus('loaded'))}
      onError={composeHandlers(own.onError as ((event: Event) => void) | undefined, () => avatar.setStatus('error'))}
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
