import { effect, onCleanup, untrack } from '@brishstack/signals';
import type { AnyPart } from '../../internal/describe.js';
import { styleText } from '../../internal/style.js';

export type Props = Record<string, unknown>;

const declarations = (text: string): Map<string, string> =>
  new Map(
    text
      .split(';')
      .filter((each) => each.includes(':'))
      .map((each) => {
        const at = each.indexOf(':');
        return [each.slice(0, at).trim(), each.slice(at + 1).trim()];
      }),
  );

/** The HTML of a server has ours among the user's own, and so says here which were theirs. */
const OWN = 'data-bs-own';
/** The attributes that the user wrote. */
export function ownOf(el: Element): Map<string, string> {
  const own = el.getAttribute(OWN);
  el.removeAttribute(OWN);
  if (own !== null) return new Map(JSON.parse(own));
  return new Map(Array.from(el.attributes, ({ name, value }) => [name, value]));
}
export function saveOwn(el: Element, own: Map<string, string>, yields: readonly string[] = []): void {
  const ours = [...own].filter(([name]) => name === 'style' || name.startsWith('aria-') || yields.includes(name));
  el.setAttribute(OWN, JSON.stringify(ours));
}

/**
 * Puts our props on an element of the user, and keeps them right. Runs in the place of a component, which ends it. The
 * user's own handlers are there already, so they run first, and can stop ours with `preventDefault()`.
 */
export function draw(
  el: HTMLElement,
  read: () => Props,
  { yields, last }: Partial<AnyPart>,
  inBrowser: boolean,
  written: Map<string, string>,
  drawAll?: () => void,
): void {
  const theirs = new Set(yields?.filter((name) => written.has(name)));
  const own = declarations(written.get('style') ?? '');
  let now: Props = {};
  const events = new Map<string, (event: Event) => void>();
  onCleanup(() => {
    for (const [name, hear] of events) el.removeEventListener(name, hear);
  });
  const listen = (name: string) => {
    const type = name.slice(2).toLowerCase();
    if (!inBrowser || events.has(type)) return;
    const hear = (event: Event) => {
      if (!event.defaultPrevented) (now[name] as ((event: Event) => void) | undefined)?.(event);
      // The owner of a text has to answer before we look at it again, or the cursor jumps to the end.
      if (event.type === 'input') drawAll?.();
    };
    events.set(type, hear);
    el.addEventListener(type, hear);
  };
  const put = (name: string, value: unknown) => {
    if (name === 'style') {
      const next = declarations(styleText(value));
      for (const [key] of declarations(styleText(now.style))) if (!next.has(key)) el.style.removeProperty(key);
      for (const [key, each] of next) if (last || !own.has(key)) el.style.setProperty(key, each);
      return;
    }
    // A field shows its property; the attribute is only where it starts.
    if (inBrowser && el.localName === 'input' && (name === 'checked' || (name === 'value' && !('checked' in now)))) {
      const field = el as unknown as Props;
      if (field[name] !== value) field[name] = value ?? '';
    } else if (value === undefined || value === null || value === false) el.removeAttribute(name);
    else el.setAttribute(name, value === true ? '' : String(value));
  };
  effect(() => {
    // Reads every getter, and so follows them all.
    const next = { ...read() };
    untrack(() => {
      const before = now;
      const old = new Set(Object.keys(before));
      // `style` looks at what is there now.
      if ('style' in next || 'style' in before) put('style', next.style);
      now = next;
      for (const [name, value] of Object.entries(next)) {
        old.delete(name);
        if (name === 'ref' || name === 'style' || theirs.has(name)) continue;
        if (name.startsWith('on')) listen(name);
        // What a user types changes a field too.
        else if (!Object.is(before[name], value) || !(name in before)) put(name, value);
      }
      for (const name of old) if (!name.startsWith('on') && name !== 'ref' && !theirs.has(name)) put(name, undefined);
    });
  });
}
