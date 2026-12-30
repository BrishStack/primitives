import { createRoot as makeRoot, effect, memo, onCleanup, runWithOwner, signal, untrack } from '@brishstack/signals';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  booleanAttribute,
  ChangeDetectorRef,
  Component,
  signal as createSignal,
  ContentChild,
  createComponent,
  DestroyRef,
  Directive,
  ElementRef,
  type EmbeddedViewRef,
  EnvironmentInjector,
  forwardRef,
  InjectionToken,
  inject,
  Injector,
  Input,
  numberAttribute,
  type OnChanges,
  type OnInit,
  PLATFORM_ID,
  type Provider,
  type SimpleChanges,
  TemplateRef,
  type Type,
  untracked,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import {
  type AnyPart,
  type AnyPiece,
  type Around,
  belongs,
  type Description,
  type Drawn,
  type Each,
  type Inner,
  type Nested,
  type Node,
  optionsOf,
  type Part,
  isItem,
} from '../../internal/describe.js';
import type { Direction } from '../../internal/direction.js';
import { createPresence } from '../../internal/presence.js';
import { createTold } from '../../internal/told.js';
import { draw, ownOf, type Props, saveOwn } from './draw.js';

// biome-ignore lint/suspicious/noExplicitAny: any component.
type AnyDescription = Description<any, any, any>;
type Own<D extends AnyDescription, Name extends string> = Name extends 'Root'
  ? D extends Description<infer Root, infer _P, infer _R>
    ? Root
    : never
  : D['parts'][Name] extends Part<infer _A, infer _T, infer O>
    ? O
    : D['parts'][Name] extends Nested<infer Left, infer _R>
      ? Left
      : never;
/** What an option of a part takes. */
export type Option<D extends AnyDescription, Name extends string, Key extends string> =
  Own<D, Name> extends infer O ? (Key extends keyof O ? O[Key] | undefined : never) : never;
/** The same as HTML writes it: `disabled`, `max="5"`. */
export type Flag<D extends AnyDescription, Name extends string, Key extends string> =
  | Option<D, Name, Key>
  | ''
  | 'true'
  | 'false';
export type Digits<D extends AnyDescription, Name extends string, Key extends string> = Option<D, Name, Key> | string;
/** What the output of a part tells: what its `onOpenChange` gets. */
export type Told<D extends AnyDescription, Name extends string, Key extends string> =
  NonNullable<Option<D, Name, Key>> extends (value: infer Value) => void ? Value : never;

/** `<button bsSwitch disabled>`: a name alone is `true`. */
export const toBoolean = <T>(value: T | '' | 'true' | 'false'): T | boolean | undefined =>
  value === undefined || value === null
    ? undefined
    : value === '' || value === 'true' || value === 'false'
      ? booleanAttribute(value)
      : value;
export const toNumber = (value: unknown): number | undefined =>
  value === undefined || value === null ? undefined : numberAttribute(value);

/** One token for each family of components, and for each thing that a part `provides`. */
const tokens = new Map<string, InjectionToken<Piece>>();
const tokenOf = (key: string): InjectionToken<Piece> => {
  if (!tokens.has(key)) tokens.set(key, new InjectionToken<Piece>(`@brishstack/primitives ${key}`));
  return tokens.get(key)!;
};
/** For the parts inside this one. */
export const provides = (piece: () => Type<unknown>, ...keys: string[]): Provider[] =>
  keys.map((key) => ({ provide: tokenOf(key), useExisting: forwardRef(piece) }));

export const DIRECTION: InjectionToken<() => Direction> = /* @__PURE__ */ new InjectionToken('direction');
export const LOCALE: InjectionToken<() => string | undefined> = /* @__PURE__ */ new InjectionToken('locale');

const told = /* @__PURE__ */ createTold(queueMicrotask);
/** Neither our signals nor those of Angular are followed. */
const quietly = <T>(read: () => T): T => untrack(() => untracked(read));

/** Ends only when told to. Angular may make a part while an effect of ours runs, and it is not the effect's to end. */
const createRoot = <T>(make: (stop: () => void) => T, options?: { prefix: string }): T =>
  runWithOwner(null, () => makeRoot(make, options));

/** Something the user gave to show, with what it gets: `<ng-template let-day>`. */
interface Shown {
  template: TemplateRef<unknown> | undefined;
  given: { $implicit: unknown };
}
interface Row {
  key: unknown;
  item: unknown;
  what: Inner[];
  setPlace: (at: number) => void;
  stop: () => void;
}
let count = 0;

/** What every part does. A part is a class of its own, as Angular wants it: `npm run angular` writes them. */
@Directive()
export abstract class Piece implements OnInit, OnChanges {
  /** Its component, and its name in that. */
  protected abstract readonly $of: readonly [AnyDescription, string];
  protected readonly $host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly $injector = inject(Injector);
  protected readonly $inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  /** What the parts inside get, by the name of the family. */
  readonly $gives: Record<string, unknown> = {};
  /** The parts that got something from this one. */
  readonly #users = new Set<Piece>();
  readonly #from = new Set<Piece>();
  readonly #follow = signal({});
  /** The user's attributes, before ours are there. */
  #written = new Map<string, string>();
  #stops: (() => void)[] = [];
  #isMade = false;
  /** Angular is not drawing it now, so that what changes can be drawn at once. */
  protected $isReady = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.#stop();
      for (const from of this.#from) from.#users.delete(this);
    });
  }

  #stop(): void {
    for (const stop of this.#stops.reverse()) stop();
    this.#stops = [];
  }

  ngOnChanges({ value }: SimpleChanges): void {
    if (!this.#isMade) return;
    const [{ parts }, key] = this.$of;
    if (value && isItem(parts[key])) this.#again();
    else quietly(() => this.#follow[1]({}));
  }

  /** Makes it anew, and with it the parts that hold on to what it was. */
  #again(): void {
    this.#stop();
    this.$isReady = false;
    this.$made(() => this.$start());
    this.$isReady = true;
    for (const user of this.#users) user.#again();
  }

  ngOnInit(): void {
    this.#isMade = true;
    if (this.$host.nodeType === 1) this.#written = ownOf(this.$host);
    this.$made(() => this.$start());
    this.$isReady = true;
  }

  /** The template with what is inside, for a part that has one. */
  protected $slot(): TemplateRef<unknown> | undefined {
    return undefined;
  }

  /** Makes something with a place of its own for its effects, and ends it with the part. */
  protected $made<T>(make: () => T): T {
    const [value, stop] = createRoot((stop) => [quietly(make), stop] as const, { prefix: `bs-${++count}-` });
    this.#stops.push(stop);
    return value;
  }

  /** The options, so that what was made from them once still follows them. */
  readonly #view: Props = new Proxy<Props>(
    {},
    {
      get: (_, key: string) => {
        if (key === 'children')
          return (given: unknown): Shown => ({ template: this.$slot(), given: { $implicit: given } });
        const all = this as unknown as Record<string, (() => unknown) & { emit(value: unknown): void }>;
        if (/^on[A-Z]/.test(key)) {
          const output = all[key[2]!.toLowerCase() + key.slice(3)];
          return output && ((value: unknown) => output.emit(value));
        }
        this.#follow[0]();
        const input = all[key];
        if (key === 'before') return input && { template: untracked(input), given: {} };
        if (typeof input === 'function') return untracked(input);
        return this.#written.get(key) || undefined;
      },
      has: (_, key: string) => (key === 'children' ? !!this.$slot() : untracked(() => this.#view[key] !== undefined)),
    },
  );

  #take(key: string | undefined, isOwn = false): unknown {
    if (key === undefined) return undefined;
    const from = this.$injector.get(tokenOf(key), null, { optional: true, skipSelf: isOwn });
    if (from && from !== this) {
      from.#users.add(this);
      this.#from.add(from);
    }
    return from?.$gives[key];
  }

  protected $start(): void {
    const [description, key] = this.$of;
    const { name, near, family = name } = description;
    const around: Around = {
      direction: this.$injector.get(DIRECTION, () => 'ltr' as const),
      locale: this.$injector.get(LOCALE, () => undefined),
      near: this.#take(near),
    };
    const start = (of: AnyDescription, view: Props) => {
      const api = of.create(optionsOf(of.live, view, around)) as unknown;
      this.$gives[of.family ?? of.name] = api;
      if (of.root) this.#put(of.root as AnyPart, api, view, around, of.family ?? of.name);
    };
    if (!(key in description.parts)) {
      start(description, this.#view);
      return;
    }
    const piece = description.parts[key] as AnyPiece;
    const api = this.#take(family, true) ?? this.#take(family);
    belongs(name, piece, api);
    if (!('of' in piece)) {
      this.#put(piece, api, this.#view, around, family);
      return;
    }
    const given = piece.give(api, this.#view) as Props;
    start(
      piece.of,
      new Proxy({} as Props, {
        get: (_, key: string) => (key in given ? given[key] : this.#view[key]),
        has: (_, key) => key in given || key in this.#view,
      }),
    );
  }

  #put(part: AnyPart, api: unknown, view: Props, around: Around, family: string): void {
    const drawn = part.draw(api, view, around);
    if (drawn.provide !== undefined) this.$gives[part.provides ?? family] = drawn.provide;
    this.$put(part, drawn);
    if (!drawn.after || !this.$inBrowser) return;
    // Beside it, for the form. The page of a server needs none of it.
    const after = drawn.after as Inner[];
    // shortcut: it stays behind when Angular moves the element in a list; a `ViewContainerRef` would not, but upsets
    // Angular when it takes over an `<ng-container>` from a server.
    const inner = innerTemplate(this.$injector);
    let beside: EmbeddedViewRef<unknown> | undefined;
    const show = afterNextRender(
      () => {
        beside = inner.make(after);
        this.$injector.get(ApplicationRef).attachView(beside);
        beside.detectChanges();
        this.$host.after(...beside.rootNodes);
      },
      { injector: this.$injector },
    );
    onCleanup(() => {
      show.destroy();
      for (const node of beside?.rootNodes ?? []) node.remove();
      beside?.destroy();
      inner.stop();
    });
  }

  /** Puts it on the element that it is written on. */
  protected $put(part: AnyPart, drawn: Drawn): void {
    if (part.tag) this.$draw(this.$host, part, drawn);
  }

  protected $draw(el: HTMLElement, part: Partial<AnyPart>, { props = {} }: Drawn, seen?: (el?: Element) => void): void {
    const all = props as Props;
    if (el.localName === 'button' && part.tag === 'button' && !el.hasAttribute('type'))
      el.setAttribute('type', 'button');
    const written = el === this.$host ? this.#written : ownOf(el);
    if (!this.$inBrowser) saveOwn(el, written, part.yields);
    draw(
      el,
      () => all,
      part,
      this.$inBrowser,
      written,
      () => this.$injector.get(ApplicationRef).tick(),
    );
    this.$tell(el, (el) => {
      seen?.(el);
      (all.ref as ((el: HTMLElement | undefined) => void) | undefined)?.(el);
    });
  }

  /** Tells `ref` of the element once it is on the page with what is in it, and before it goes. */
  protected $tell(el: HTMLElement, tell: (el: HTMLElement | undefined) => void): void {
    if (this.$inBrowser) onCleanup(told(tell, el));
  }
}

/** A part that is not always on the page, or is elsewhere on it: `<div *bsDialogContent>`. */
@Directive()
export abstract class Leaving extends Piece {
  readonly #views = inject(ViewContainerRef);
  readonly #template = inject<TemplateRef<unknown>>(TemplateRef, { optional: true });

  protected override $slot(): TemplateRef<unknown> | undefined {
    return this.#template ?? undefined;
  }

  protected override $put(part: AnyPart, drawn: Drawn): void {
    if (!this.#template) {
      const [{ name }, key] = this.$of;
      const star = `*bs${name}${key === 'Root' ? '' : key}`;
      throw new Error(`@brishstack/primitives: write a star: ${star}.`);
    }
    if (part.portal && !this.$inBrowser) return;
    if (!part.tag) {
      const inner = innerTemplate(this.$injector);
      const view = inner.make(drawn.inside, this.#views);
      onCleanup(() => {
        view.destroy();
        inner.stop();
      });
      return;
    }
    const { when = () => true, leaves } = drawn;
    const [isDrawn, setDrawn] = signal(!!untrack(when));
    // It looks for an exit animation, and so must hear of the end after the element shows it.
    const presence = leaves ? createPresence(isDrawn) : undefined;
    const isHere = memo(() => !!when() || !!presence?.mounted());
    effect(() => {
      const isOn = !!when();
      queueMicrotask(() => setDrawn(isOn));
    });
    effect(() => {
      if (!isHere()) return;
      onCleanup(quietly(() => this.#show(part, drawn, presence?.ref)));
    });
  }

  #show(part: AnyPart, drawn: Drawn, seen?: (el?: Element) => void): () => void {
    const view = this.#views.createEmbeddedView(this.#template!) as EmbeddedViewRef<unknown>;
    // What is in it is there before anyone looks for it.
    if (this.$isReady) view.detectChanges();
    const el = view.rootNodes.find((node: Node_) => node.nodeType === 1) as HTMLElement;
    const box = part.portal ? document.createElement('div') : undefined;
    if (box) {
      box.setAttribute('data-bs-portal', '');
      box.append(...view.rootNodes);
      document.body.append(box);
    }
    const stop = createRoot((stop) => {
      this.$draw(el, part, drawn, seen);
      return stop;
    });
    return () => {
      stop();
      if (!view.destroyed) view.destroy();
      box?.remove();
    };
  }
}
type Node_ = globalThis.Node;

/** An element of ours inside a part. */
@Directive({ selector: '[bsNode]' })
export class DrawnNode implements OnInit {
  @Input({ required: true }) bsNode!: Node;
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly #inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  #stop: (() => void) | undefined;
  #gone: (() => void) | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.#stop?.();
      this.#gone?.();
    });
  }

  ngOnInit(): void {
    const props = (this.bsNode.props ?? {}) as Props;
    this.#stop = createRoot((stop) => {
      quietly(() => draw(this.#host, () => props, {}, this.#inBrowser, new Map()));
      return stop;
    });
    const tell = props.ref as ((el: HTMLElement | undefined) => void) | undefined;
    if (tell && this.#inBrowser) this.#gone = told(tell, this.#host);
  }
}

/** Draws what a part has inside or beside it. */
const INNER = `<ng-template #inner let-all>@for (what of all; track self(what)) {@switch (kindOf(what)) {@case ('text') {{{ textOf(what) }}}@case ('content') {@if (shown(what); as it) {<ng-container [ngTemplateOutlet]="it.template" [ngTemplateOutletContext]="it.given" />}}@case ('each') {@for (row of rows(what); track row.key) {<ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: row.what }" />}}@default {@if (isOn(what)) {@switch (what.tag) {@case ('') {<ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" />}@case ('div') {<div [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></div>}@case ('span') {<span [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></span>}@case ('button') {<button [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></button>}@case ('ol') {<ol [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></ol>}@case ('ul') {<ul [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></ul>}@case ('thead') {<thead [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></thead>}@case ('tbody') {<tbody [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></tbody>}@case ('tr') {<tr [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></tr>}@case ('th') {<th [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></th>}@case ('td') {<td [bsNode]="what"><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: what.inside }" /></td>}@case ('input') {<input [bsNode]="what" />}}}}}}</ng-template>`;
/** For a part with something of ours inside it. */
export const INSIDE = `${INNER}<ng-template #children><ng-content /></ng-template><ng-container [ngTemplateOutlet]="inner" [ngTemplateOutletContext]="{ $implicit: $inside }" />`;
export const PARTS_OF_INNER = [NgTemplateOutlet, DrawnNode] as const;

/** What the template above asks for. Each answer is kept, and follows our signals. */
class Asked {
  readonly #kept = new Map<unknown, () => unknown>();
  readonly #stops: (() => void)[] = [];
  readonly #prefix = `bs-${++count}-`;
  /** Draws what changed. */
  readonly #look: () => void;
  constructor(look: () => void) {
    this.#look = look;
  }

  #live<T>(by: unknown, make: () => () => T): T {
    const kept = this.#kept.get(by) as (() => T) | undefined;
    if (kept) return kept();
    const now = untracked(() =>
      createRoot(
        (stop) => {
          this.#stops.push(stop);
          const read = untrack(make);
          const live = createSignal(untrack(read));
          effect(() => {
            const next = read();
            quietly(() => {
              if (Object.is(live(), next)) return;
              live.set(next);
              // At once, as the focus may go to what is new.
              this.#look();
            });
          });
          return live;
        },
        { prefix: this.#prefix },
      ),
    );
    this.#kept.set(by, now);
    return now();
  }

  kindOf(what: Inner): string {
    if (typeof what !== 'object') return 'text';
    return 'content' in what ? 'content' : 'each' in what ? 'each' : 'node';
  }
  textOf(what: string | (() => string | undefined)): string {
    return typeof what === 'string' ? what : (this.#live(what, () => what) ?? '');
  }
  shown(what: { content: () => unknown }): Shown | undefined {
    return this.#live(what, () => () => {
      const shown = what.content() as (() => Shown) | Shown | undefined;
      const it = typeof shown === 'function' ? shown() : shown;
      return it?.template && it;
    });
  }
  isOn(what: Node): boolean {
    return !what.when || !!this.#live(what, () => what.when!);
  }
  rows(what: Each): Row[] {
    return this.#live(what, () => {
      let rows: Row[] = [];
      this.#stops.push(() => {
        for (const row of rows) row.stop();
      });
      const items = memo(() => [...what.each()]);
      return () => {
        const all = items() as unknown[];
        return untrack(() => {
          const old = new Map(rows.map((row) => [row.key, row]));
          rows = all.map((item, at) => {
            const key = what.key?.(item, at) ?? at;
            const before = old.get(key);
            if (before && Object.is(before.item, item)) {
              old.delete(key);
              before.setPlace(at);
              return before;
            }
            return createRoot(
              (stop) => {
                const [place, setPlace] = signal(at);
                return { key, item, what: [what.draw(item, place)], setPlace, stop };
              },
              { prefix: `${this.#prefix}${String(key)}-` },
            );
          });
          for (const row of old.values()) row.stop();
          return rows;
        });
      };
    });
  }
  end(): void {
    for (const stop of this.#stops) stop();
  }
}

/** A part with something of ours inside it. */
@Directive()
export abstract class Filled extends Piece {
  readonly #look = inject(ChangeDetectorRef);
  readonly #asked = new Asked(() => this.#look.detectChanges());
  protected $inside: readonly Inner[] = [];
  @ViewChild('children', { static: true }) $children!: TemplateRef<unknown>;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.#asked.end());
  }
  protected override $slot(): TemplateRef<unknown> | undefined {
    return this.$children;
  }
  protected override $put(part: AnyPart, drawn: Drawn): void {
    this.$inside = drawn.inside ?? [];
    super.$put(part, drawn);
  }
  /** Angular warns of a list that is all new when it is told by what is in it. */
  protected self(what: Inner) {
    return what;
  }
  protected kindOf(what: Inner) {
    return this.#asked.kindOf(what);
  }
  protected textOf(what: string | (() => string | undefined)) {
    return this.#asked.textOf(what);
  }
  protected shown(what: { content: () => unknown }) {
    return this.#asked.shown(what);
  }
  protected isOn(what: Node) {
    return this.#asked.isOn(what);
  }
  protected rows(what: Each) {
    return this.#asked.rows(what);
  }
}

/** One whose children are drawn by it, when it wants: `<ng-template let-toast>`. */
@Directive()
export abstract class Repeated extends Filled {
  @ContentChild(TemplateRef, { static: true, descendants: false }) $given?: TemplateRef<unknown>;
  protected override $slot(): TemplateRef<unknown> | undefined {
    return this.$given;
  }
}

/** Holds the template, for the parts that have none of their own. */
@Component({ selector: 'bs-inner', template: INNER, imports: [NgTemplateOutlet, DrawnNode] })
export class InnerHost {
  look: (() => void) | undefined;
  readonly #asked = new Asked(() => this.look?.());
  @ViewChild('inner', { static: true }) inner!: TemplateRef<unknown>;
  constructor() {
    inject(DestroyRef).onDestroy(() => this.#asked.end());
  }
  /** Angular warns of a list that is all new when it is told by what is in it. */
  protected self(what: Inner) {
    return what;
  }
  protected kindOf(what: Inner) {
    return this.#asked.kindOf(what);
  }
  protected textOf(what: string | (() => string | undefined)) {
    return this.#asked.textOf(what);
  }
  protected shown(what: { content: () => unknown }) {
    return this.#asked.shown(what);
  }
  protected isOn(what: Node) {
    return this.#asked.isOn(what);
  }
  protected rows(what: Each) {
    return this.#asked.rows(what);
  }
}
const innerTemplate = (injector: Injector) => {
  const host = createComponent(InnerHost, { environmentInjector: injector.get(EnvironmentInjector) });
  return {
    make(all: readonly Inner[] | undefined, views?: ViewContainerRef): EmbeddedViewRef<unknown> {
      const template = host.instance.inner;
      const given = { $implicit: all };
      const view = views ? views.createEmbeddedView(template, given) : template.createEmbeddedView(given);
      host.instance.look = () => view.detectChanges();
      return view;
    },
    stop: () => host.destroy(),
  };
};
