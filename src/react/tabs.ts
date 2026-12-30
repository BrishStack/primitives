import { tabsParts } from '../tabs/describe.js';
import { reactParts } from './make.js';

/** Panels shown one at a time, chosen by a row of tabs. */
export const Tabs = reactParts(tabsParts);
