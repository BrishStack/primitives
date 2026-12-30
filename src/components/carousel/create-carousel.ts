import { effect, onCleanup, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { whileThere } from '../../internal/while-there.js';

export interface CarouselOptions {
  index?: (() => number | undefined) | undefined;
  defaultIndex?: number | undefined;
  onIndexChange?: ((index: number) => void) | undefined;
  /** How many slides. Default: those that have `getSlideProps` and are on the page. */
  count?: (() => number) | undefined;
  /** Next from the last slide goes to the first. */
  loop?: boolean | undefined;
  locale?: string | undefined;
}

export type CarouselApi = ReturnType<typeof createCarousel>;

/** How far the slide's leading edge is from where it rests: the viewport's edge, inside its padding. */
function distance(viewport: Element, slide: Element): number {
  const [a, b] = [viewport.getBoundingClientRect(), slide.getBoundingClientRect()];
  const { direction, paddingInlineStart } = getComputedStyle(viewport);
  const inset = Number.parseFloat(paddingInlineStart) || 0;
  return direction === 'rtl' ? b.right - a.right + inset : b.left - a.left - inset;
}

function show(viewport: Element, slide: Element, behavior: ScrollBehavior): void {
  const by = distance(viewport, slide);
  // A place, not a distance: Firefox adds a distance to a scroll that is still under way.
  if (Math.abs(by) >= 1) viewport.scrollTo({ left: viewport.scrollLeft + by, behavior });
}

/** Which slide of a set is current. */
export function createCarousel(options: CarouselOptions = {}) {
  const [mounted, setSlides] = signal<Element[]>([]);
  /** Page order, not the order they arrived in: a slide added first is first. */
  const slides = () =>
    [...mounted()].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1));
  const count = () => options.count?.() ?? slides().length;
  const [index, setRaw] = createControllable({
    value: () => options.index?.(),
    defaultValue: options.defaultIndex ?? 0,
    onChange: (next) => options.onIndexChange?.(next),
  });
  const setIndex = (next: number) => {
    const all = untrack(count);
    if (!all) return;
    setRaw(options.loop ? ((next % all) + all) % all : Math.min(Math.max(next, 0), all - 1));
  };
  const next = () => setIndex(untrack(index) + 1);
  const previous = () => setIndex(untrack(index) - 1);
  const canNext = () => (options.loop ? count() > 1 : index() < count() - 1);
  const canPrevious = () => (options.loop ? count() > 1 : index() > 0);

  const [viewport, setViewport] = signal<Element | undefined>(undefined);
  let sized = false;
  effect(() => {
    const el = viewport();
    const slide = slides()[index()];
    if (!el || !slide || !sized) return;
    show(el, slide, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  });
  let settle: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(settle));
  // Not `disabled`, which would drop the focus of the person who just pressed it.
  const stepProps = (can: () => boolean, go: () => void) => ({
    get 'aria-disabled'() {
      return can() ? undefined : ('true' as const);
    },
    get 'data-disabled'() {
      return can() ? undefined : '';
    },
    onClick: () => go(),
  });
  return {
    index,
    setIndex,
    count,
    slides,
    next,
    previous,
    canNext,
    canPrevious,
    getRootProps() {
      return { role: 'region' as const };
    },
    /** The strip that scrolls, with the browser's own swiping and snapping. */
    getViewportProps() {
      return {
        tabindex: 0,
        style: 'display:flex;overflow-x:auto;scroll-snap-type:x mandatory;',
        ref: whileThere((el) => {
          setViewport(el);
          // At once, when it first gets a size (later than its start in a closed tab) and whenever that changes:
          // Safari does not keep the slide in place itself.
          const observer =
            typeof ResizeObserver === 'undefined'
              ? undefined
              : new ResizeObserver(() => {
                  sized = el.clientWidth > 0;
                  const slide = untrack(slides)[untrack(index)];
                  if (sized && slide) show(el, slide, 'instant');
                });
          observer?.observe(el);
          return () => {
            observer?.disconnect();
            sized = false;
            setViewport(undefined);
          };
        }),
        onScroll: (event: Event) => {
          const el = event.currentTarget as Element;
          clearTimeout(settle);
          // After a swipe comes to rest, the slide nearest the start is the current one.
          settle = setTimeout(() => {
            const gaps = untrack(slides).map((slide) => Math.abs(distance(el, slide)));
            setIndex(gaps.indexOf(Math.min(...gaps)));
          }, 120);
        },
      };
    },
    getSlideProps() {
      const [element, setElement] = signal<Element | undefined>(undefined);
      const position = () => slides().indexOf(element() as Element);
      return {
        role: 'group' as const,
        get 'aria-label'() {
          const format = new Intl.NumberFormat(options.locale);
          return `${format.format(position() + 1)} / ${format.format(slides().length)}`;
        },
        get 'data-state'() {
          return index() === position() ? 'active' : 'inactive';
        },
        style: 'flex:0 0 100%;scroll-snap-align:start;',
        ref: whileThere((el) => {
          setElement(el);
          setSlides([...untrack(mounted), el]);
          return () => {
            setElement(undefined);
            setSlides(untrack(mounted).filter((other) => other !== el));
          };
        }),
      };
    },
    /** For the eye only: each slide says its own number. */
    getDotsProps() {
      return { 'aria-hidden': 'true' as const };
    },
    getDotProps(position: () => number) {
      return {
        get 'data-state'() {
          return index() === position() ? 'active' : 'inactive';
        },
      };
    },
    getPreviousProps: () => stepProps(canPrevious, previous),
    getNextProps: () => stepProps(canNext, next),
  };
}
