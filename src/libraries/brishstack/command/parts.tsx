import { brishParts } from '../internal/brish.js';
import { commandParts } from '../../../components/command/describe.js';

/** A command palette's list. Put it in a `Dialog` to open it over the page. */
export const Command = brishParts(commandParts);
