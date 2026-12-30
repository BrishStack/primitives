import { signal } from '@brishstack/signals';

export type AvatarStatus = 'loading' | 'loaded' | 'error';
export type AvatarApi = ReturnType<typeof createAvatar>;

/** Whether the picture has arrived. */
export function createAvatar() {
  const [status, setStatus] = signal<AvatarStatus>('loading');
  return {
    status,
    setStatus,
    getRootProps() {
      return {
        get 'data-state'() {
          return status();
        },
      };
    },
    getImageProps() {
      return {
        get style() {
          return status() === 'loaded' ? '' : 'display:none;';
        },
        onLoad: () => setStatus('loaded'),
        onError: () => setStatus('error'),
        // One from a server's page may have come before this ran.
        ref: (el: HTMLElement | undefined) => {
          const image = el as HTMLImageElement | undefined;
          if (image?.complete && image.naturalWidth) setStatus('loaded');
        },
      };
    },
  };
}
