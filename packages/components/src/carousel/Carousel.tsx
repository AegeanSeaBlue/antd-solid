import { children as resolveChildren, createSignal, For, onSettled, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import { useLocale } from '../locale/useLocale';
import styleFn, { DotDuration, prepareComponentToken } from './style';

export type CarouselDotPlacement = 'top' | 'bottom' | 'start' | 'end' | 'left' | 'right';
export type CarouselEffect = 'scrollx' | 'fade';

export interface CarouselRef {
  goTo: (slide: number, dontAnimate?: boolean) => void;
  next: () => void;
  prev: () => void;
  autoPlay: (play?: boolean) => void;
  pause: () => void;
  nativeElement: HTMLElement | undefined;
}

export interface CarouselProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  id?: string;
  children?: JSX.Element;
  dots?: boolean | { className?: string };
  arrows?: boolean;
  prevArrow?: JSX.Element;
  nextArrow?: JSX.Element;
  dotPlacement?: CarouselDotPlacement;
  /** @deprecated Use `dotPlacement`. */
  dotPosition?: CarouselDotPlacement;
  vertical?: boolean;
  autoplay?: boolean | { dotDuration?: boolean };
  autoplaySpeed?: number;
  rtl?: boolean;
  initialSlide?: number;
  effect?: CarouselEffect;
  speed?: number;
  draggable?: boolean;
  waitForAnimate?: boolean;
  beforeChange?: (current: number, next: number) => boolean | void;
  afterChange?: (current: number) => void;
  easing?: string;
  infinite?: boolean;
  ref?: (api: CarouselRef) => void;
  [key: string]: any;
}

const useStyle = genStyleHooks('Carousel', styleFn as (token: StyleToken) => any, {
  prefixName: 'carousel',
  prepareComponentToken,
});

export default function Carousel(props: CarouselProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const locale = useLocale('Carousel', { prevSlide: 'Previous slide', nextSlide: 'Next slide' });
  const resolved = resolveChildren(() => props.children);
  const slides = () => resolved.toArray();

  const placement = () => {
    const p = props.dotPlacement ?? props.dotPosition ?? 'bottom';
    if (p === 'left') return 'start';
    if (p === 'right') return 'end';
    return p;
  };
  const vertical = () => (props.vertical !== undefined ? props.vertical : placement() === 'start' || placement() === 'end');
  const isRtl = () => (props.rtl ?? config.direction === 'rtl') && !vertical();

  const [current, setCurrent] = createSignal(props.initialSlide ?? 0);
  const [animating, setAnimating] = createSignal(false);
  const [hovering, setHovering] = createSignal(false);

  let nativeElement: HTMLElement | undefined;
  let autoplayTimer: ReturnType<typeof setTimeout> | undefined;
  let animationTimer: ReturnType<typeof setTimeout> | undefined;

  const speed = () => props.speed ?? 500;
  const count = () => slides().length;
  const autoplayEnabled = () => !!props.autoplay && count() > 1;

  const clearAutoplay = () => {
    if (autoplayTimer !== undefined) {
      clearTimeout(autoplayTimer);
      autoplayTimer = undefined;
    }
  };
  const clearAnimation = () => {
    if (animationTimer !== undefined) {
      clearTimeout(animationTimer);
      animationTimer = undefined;
    }
  };

  const changeTo = (rawIndex: number, dontAnimate = false) => {
    const len = count();
    if (len <= 0) return;
    const next = ((rawIndex % len) + len) % len;
    if (next === current()) return;
    if (props.waitForAnimate && animating()) return;
    if (props.beforeChange) {
      const result = props.beforeChange(current(), next);
      if (result === false) return;
    }
    setCurrent(next);
    if (!dontAnimate && speed() > 0) {
      setAnimating(true);
      clearAnimation();
      animationTimer = setTimeout(() => {
        animationTimer = undefined;
        setAnimating(false);
      }, speed());
    }
    if (props.afterChange) {
      if (dontAnimate || speed() <= 0) props.afterChange(next);
      else {
        const cb = props.afterChange;
        setTimeout(() => cb(next), speed());
      }
    }
  };

  const next = () => changeTo(current() + 1);
  const prev = () => changeTo(current() - 1);
  const goTo = (slide: number, dontAnimate = false) => {
    if (typeof slide !== 'number' || Number.isNaN(slide)) return;
    changeTo(slide, dontAnimate);
  };

  const scheduleAutoplay = () => {
    clearAutoplay();
    if (!autoplayEnabled() || hovering()) return;
    autoplayTimer = setTimeout(() => {
      autoplayTimer = undefined;
      next();
      scheduleAutoplay();
    }, props.autoplaySpeed ?? 3000);
  };

  const autoPlay = (play = true) => {
    if (play) scheduleAutoplay();
    else clearAutoplay();
  };
  const pause = () => clearAutoplay();

  onSettled(() => {
    const initial = props.initialSlide ?? 0;
    const startIndex = isRtl() && count() > 0 ? count() - initial - 1 : initial;
    if (startIndex !== current()) setCurrent(startIndex);
    props.ref?.({ goTo, next, prev, autoPlay, pause, nativeElement });
    scheduleAutoplay();
    return () => {
      clearAutoplay();
      clearAnimation();
    };
  });

  const trackStyle = (): JSX.CSSProperties => {
    if (props.effect === 'fade') {
      return { display: 'grid' } as JSX.CSSProperties;
    }
    const offset = vertical() ? `translateY(-${current() * 100}%)` : `translateX(-${current() * 100}%)`;
    return {
      display: 'flex',
      transform: offset,
      transition: speed() > 0 ? `transform ${speed()}ms ease` : undefined,
    } as JSX.CSSProperties;
  };

  const slideStyle = (index: number): JSX.CSSProperties => {
    if (props.effect === 'fade') {
      return {
        display: 'block',
        gridArea: '1 / 1',
        opacity: index === current() ? 1 : 0,
        pointerEvents: index === current() ? 'auto' : 'none',
        transition: `opacity ${speed()}ms ease`,
        width: '100%',
        float: 'none',
      } as JSX.CSSProperties;
    }
    return {
      flex: '0 0 100%',
      width: '100%',
      float: 'none',
      display: 'block',
    };
  };

  const dotsClassName = () => {
    const dots = props.dots;
    const custom = typeof dots === 'object' && dots ? dots.className : undefined;
    return ['slick-dots', `slick-dots-${placement()}`, custom];
  };

  const showDuration = () => !!props.autoplay && isPlainObject(props.autoplay) && !!(props.autoplay as any).dotDuration;
  const rootStyle = (): JSX.CSSProperties => {
    const base = mergeStyles(props.style);
    if (showDuration()) {
      (base as any)[DotDuration] = `${props.autoplaySpeed ?? 3000}ms`;
    }
    return base;
  };

  // Basic pointer dragging
  let dragStart: { x: number; y: number } | null = null;
  const onPointerDown = (e: PointerEvent) => {
    if (!props.draggable) return;
    dragStart = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!props.draggable || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    dragStart = null;
    const delta = vertical() ? dy : dx;
    if (Math.abs(delta) < 40) return;
    const forward = isRtl() && !vertical() ? delta > 0 : delta < 0;
    if (forward) next();
    else prev();
  };

  const arrowPrev = () => {
    if (props.prevArrow !== undefined) return props.prevArrow;
    return (
      <button
        type="button"
        class="slick-prev"
        aria-label={isRtl() ? locale().nextSlide : locale().prevSlide}
        onClick={prev}
      />
    );
  };
  const arrowNext = () => {
    if (props.nextArrow !== undefined) return props.nextArrow;
    return (
      <button
        type="button"
        class="slick-next"
        aria-label={isRtl() ? locale().prevSlide : locale().nextSlide}
        onClick={next}
      />
    );
  };
  const bindArrow = (node: JSX.Element): JSX.Element => {
    // If user supplied an element, wrap to attach click handlers.
    return node;
  };
  void bindArrow;

  return (
    <div
      ref={(el) => {
        nativeElement = el;
      }}
      id={props.id}
      class={[
        prefixCls(),
        hashId(),
        isRtl() && `${prefixCls()}-rtl`,
        vertical() && `${prefixCls()}-vertical`,
        props.class,
        props.rootClassName,
      ]}
      style={rootStyle()}
      onPointerEnter={() => {
        setHovering(true);
        clearAutoplay();
      }}
      onPointerLeave={() => {
        setHovering(false);
        scheduleAutoplay();
      }}
    >
      <div class="slick-slider slick-initialized">
        <Show when={props.arrows}>
          <Show when={props.prevArrow !== undefined} fallback={arrowPrev()}>
            <span onClick={() => prev()}>{props.prevArrow}</span>
          </Show>
        </Show>
        <div
          class="slick-list"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          <div class="slick-track" style={trackStyle()}>
            <For each={slides()}>
              {(slide, index) => (
                <div
                  class={[
                    'slick-slide',
                    index() === current() && 'slick-active',
                    index() === current() && 'slick-current',
                  ]}
                  style={slideStyle(index())}
                  aria-hidden={index() !== current() ? "true" : "false"}
                  tabindex={index() === current() ? 0 : -1}
                >
                  <div>
                    <div>{slide}</div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
        <Show when={props.arrows}>
          <Show when={props.nextArrow !== undefined} fallback={arrowNext()}>
            <span onClick={() => next()}>{props.nextArrow}</span>
          </Show>
        </Show>
        <Show when={props.dots !== false}>
          <ul class={dotsClassName()}>
            <For each={slides()}>
              {(_, index) => (
                <li class={index() === current() ? 'slick-active' : ''}>
                  <button
                    type="button"
                    aria-label={`Slide ${index() + 1}`}
                    onClick={() => goTo(index())}
                  >
                    {index() + 1}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </div>
  );
}
