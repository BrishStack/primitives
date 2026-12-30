import { describe, part } from '../../internal/describe.js';
import { type AvatarApi, createAvatar } from './create-avatar.js';

/** A picture of a person or thing, with a stand-in. */
export const avatarParts = describe<object>()({
  name: 'Avatar',
  create: createAvatar,
  live: [],
  root: part('span', (avatar: AvatarApi) => ({ props: avatar.getRootProps() }), { yields: ['data-state'] }),
  parts: {
    /** Shown once it has loaded. Give it `alt`. */
    Image: part('img', (avatar: AvatarApi) => ({ props: avatar.getImageProps() }), { last: true }),
    /** Shown while the image loads, and if it fails. */
    Fallback: part('span', (avatar: AvatarApi) => ({ when: () => avatar.status() !== 'loaded' })),
  },
});
