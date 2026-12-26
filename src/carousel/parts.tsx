import { useLocale } from '../internal/locale.js';
import { styleText } from '../internal/style.js';
import {
  createContext,
  effect,
  For,
  onCleanup,
  onMount,
  type Renderable,
  signal,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type CarouselApi, type CarouselOptions, createCarousel } from './create-carousel.js';

interface State extends CarouselApi {
  slides: () => Element[];
  register: (slide: Element) => () => void;
  label: (position: number) => string;
}
const CarouselContext = createContext<State | undefined>(undefined);

function useCarousel(): State {
  const carousel = useContext(CarouselContext);
  if (!carousel) throw new Error('@brishstack/primitives: a Carousel part must be used inside <Carousel.Root>.');
  return carousel;
}

export type CarouselRootProps = PartProps<'div'> &
  Omit<CarouselOptions, 'index' | 'count'> & { index?: number | undefined; locale?: string | undefined };

function Root(props: CarouselRootProps): Renderable {
  const [own, rest] = splitProps(props, ['index', 'defaultIndex', 'onIndexChange', 'loop', 'locale']);
  const locale = useLocale(() => own.locale);
  const [mounted, setSlides] = signal<Element[]>([]);
  // Page order, not the order they arrived in: a slide added first is first.
  const slides = () =>
    [...mounted()].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1));
  const api = createCarousel({
    index: () => own.index,
    defaultIndex: own.defaultIndex,
    onIndexChange: (index) => own.onIndexChange?.(index),
    count: () => slides().length,
    get loop() {
      return own.loop;
    },
  });
  const state: State = {
    ...api,
    slides,
    register(slide) {
      setSlides([...untrack(mounted), slide]);
      return () => setSlides(untrack(mounted).filter((other) => other !== slide));
    },
    label: (position) => {
      const format = new Intl.NumberFormat(locale());
      return `${format.format(position)} / ${format.format(slides().length)}`;
    },
  };
  return (
    <CarouselContext.Provider value={state}>
      <Polymorphic tag="div" role="region" {...rest} />
    </CarouselContext.Provider>
  );
}

/** How far the slide's leading edge is from where it rests: the viewport's edge, inside its padding. */
function distance(viewport: Element, slide: Element): number {
  const [a, b] = [viewport.getBoundingClientRect(), slide.getBoundingClientRect()];
  const { direction, paddingInlineStart } = getComputedStyle(viewport);
  const inset = Number.parseFloat(paddingInlineStart) || 0;
  return direction === 'rtl' ? b.right - a.right + inset : b.left - a.left - inset;
}

/** The strip that scrolls, with the browser's own swiping and snapping. With a name it is a group. */
function Viewport(props: PartProps<'div'>): Renderable {
  const carousel = useCarousel();
  const [own, rest] = splitProps(props, ['ref', 'style', 'onScroll']);
  const [element, setElement] = signal<Element | undefined>(undefined);
  let settle: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(settle));
  let sized = false;
  const show = (viewport: Element, slide: Element, behavior: ScrollBehavior) => {
    const by = distance(viewport, slide);
    // A place, not a distance: Firefox adds a distance to a scroll that is still under way.
    if (Math.abs(by) >= 1) viewport.scrollTo({ left: viewport.scrollLeft + by, behavior });
  };
  effect(() => {
    const viewport = element();
    const slide = carousel.slides()[carousel.index()];
    if (!viewport || !slide || !sized) return;
    show(viewport, slide, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  });
  // At once, when it first gets a size (later than its start in a closed tab) and whenever that changes:
  // Safari does not keep the slide in place itself.
  onMount(() => {
    const viewport = untrack(element);
    if (!viewport || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      sized = viewport.clientWidth > 0;
      const slide = untrack(carousel.slides)[untrack(carousel.index)];
      if (sized && slide) show(viewport, slide, 'instant');
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  });
  // After a swipe comes to rest, the slide nearest the start is the current one.
  const settled = () => {
    const viewport = untrack(element) as Element;
    const gaps = untrack(carousel.slides).map((slide) => Math.abs(distance(viewport, slide)));
    carousel.setIndex(gaps.indexOf(Math.min(...gaps)));
  };
  return (
    <Polymorphic
      tag="div"
      tabindex={0}
      // A name counts only on something with a role.
      role={'aria-label' in props || 'aria-labelledby' in props ? 'group' : undefined}
      {...rest}
      style={`display:flex;overflow-x:auto;scroll-snap-type:x mandatory;${styleText(own.style)}`}
      ref={mergeRefs<HTMLElement>(own.ref as never, setElement)}
      onScroll={composeHandlers(own.onScroll as ((event: Event) => void) | undefined, () => {
        clearTimeout(settle);
        settle = setTimeout(settled, 120);
      })}
    />
  );
}

function Slide(props: PartProps<'div'>): Renderable {
  const carousel = useCarousel();
  const [own, rest] = splitProps(props, ['ref', 'style']);
  const [element, setElement] = signal<Element | undefined>(undefined);
  onMount(() => carousel.register(untrack(element) as Element));
  const position = () => carousel.slides().indexOf(element() as Element);
  return (
    <Polymorphic
      tag="div"
      role="group"
      aria-label={carousel.label(position() + 1)}
      {...rest}
      data-state={carousel.index() === position() ? 'active' : 'inactive'}
      style={`flex:0 0 100%;scroll-snap-align:start;${styleText(own.style)}`}
      ref={mergeRefs<HTMLElement>(own.ref as never, setElement)}
    />
  );
}

/** One `span` for each slide, with its `data-state`. For the eye only: each slide says its own number. */
function Dots(props: PartProps<'div'>): Renderable {
  const carousel = useCarousel();
  return (
    <Polymorphic tag="div" aria-hidden="true" {...props}>
      <For each={carousel.slides()}>
        {(_, position) => <span data-state={carousel.index() === position() ? 'active' : 'inactive'} />}
      </For>
    </Polymorphic>
  );
}

function Step(props: PartProps<'button'> & { by: 1 | -1 }): Renderable {
  const carousel = useCarousel();
  const [own, rest] = splitProps(props, ['by', 'onClick']);
  return (
    <Polymorphic
      tag="button"
      type="button"
      // Not `disabled`, which would drop the focus of the person who just pressed it.
      aria-disabled={(own.by === 1 ? !carousel.canNext() : !carousel.canPrevious()) ? 'true' : undefined}
      data-disabled={(own.by === 1 ? !carousel.canNext() : !carousel.canPrevious()) ? '' : undefined}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () =>
        own.by === 1 ? carousel.next() : carousel.previous(),
      )}
    />
  );
}

/** Name it with `aria-label`. */
function Previous(props: PartProps<'button'>): Renderable {
  return <Step {...props} by={-1} />;
}

/** Name it with `aria-label`. */
function Next(props: PartProps<'button'>): Renderable {
  return <Step {...props} by={1} />;
}

/** Slides shown one at a time. It does not play on its own. */
export const Carousel = { Root, Viewport, Slide, Dots, Previous, Next };
