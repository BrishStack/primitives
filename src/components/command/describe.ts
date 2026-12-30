import { childrenOf, describe, part } from '../../internal/describe.js';
import { type CommandApi, type CommandItemOptions, type CommandOptions, createCommand } from './create-command.js';

export type CommandRootOptions = Omit<CommandOptions, 'label'> & {
  /** The accessible name of the input and of the list. */
  label: string;
};
type Inside = CommandApi & { group?: ReturnType<CommandApi['createGroup']> };

/** A command palette's list. Put it in a `Dialog` to open it over the page. */
export const commandParts = describe<CommandRootOptions>()({
  name: 'Command',
  create: createCommand,
  live: [],
  root: part('div', (_: CommandApi, __: CommandRootOptions) => ({}), { own: ['label', 'filter'] }),
  parts: {
    Input: part('input', (command: CommandApi) => ({ props: command.getInputProps() }), {
      yields: ['type', 'role', 'aria-label', 'autocomplete', 'spellcheck'],
    }),
    List: part('div', (command: CommandApi) => ({ props: command.getListProps() }), {
      yields: ['role', 'aria-label'],
    }),
    Item: part(
      'div',
      (command: Inside, user: CommandItemOptions) => ({ props: command.getItemProps(user, command.group) }),
      { own: ['value', 'keywords', 'disabled', 'onSelect'], yields: ['role'] },
    ),
    /** Items under a heading; hidden when none of them match. */
    Group: part(
      'div',
      (command: CommandApi, user: { heading: string }) => {
        const group = command.createGroup();
        return {
          props: group.getProps(),
          provide: { ...command, group } satisfies Inside,
          inside: [
            { tag: 'div' as const, props: group.getHeadingProps(), inside: [() => user.heading] },
            childrenOf(user),
          ],
        };
      },
      { own: ['heading'], yields: ['role', 'aria-labelledby'] },
    ),
    /** Shown, and read out, when nothing matches. Put it beside `List`, not inside it. */
    Empty: part(
      'div',
      (command: CommandApi, user: object) => ({
        props: { role: 'status' as const },
        inside: [{ tag: '' as const, when: () => !command.found(), inside: [childrenOf(user)] }],
      }),
      { yields: ['role'] },
    ),
  },
});
