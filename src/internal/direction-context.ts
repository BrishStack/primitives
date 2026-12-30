import { createContext } from '@brishstack/js';
import type { Direction } from './direction.js';

/** What `DirectionProvider` says, for content that has no element to copy it from. */
export const DirectionContext = createContext<(() => Direction) | undefined>(undefined);
