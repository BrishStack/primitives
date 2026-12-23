import { createContext, useContext } from '@brishstack/js';

/** What `DirectionProvider` says about the locale. */
export const LocaleContext = createContext<(() => string | undefined) | undefined>(undefined);

/** A part's own `locale`, or else the provider's. */
export function useLocale(own: () => string | undefined): () => string | undefined {
  const provided = useContext(LocaleContext);
  return () => own() ?? provided?.();
}
