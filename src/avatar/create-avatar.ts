import { signal } from '@brishstack/signals';

export type AvatarStatus = 'loading' | 'loaded' | 'error';
export type AvatarApi = ReturnType<typeof createAvatar>;

/** Whether the picture has arrived. */
export function createAvatar() {
  const [status, setStatus] = signal<AvatarStatus>('loading');
  return { status, setStatus };
}
