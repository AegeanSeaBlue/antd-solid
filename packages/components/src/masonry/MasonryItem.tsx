import { createEffect, createSignal, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { mergeStyles } from '../_util/style';
import type { MasonryItemType } from './Masonry';

export interface MasonryItemProps {
  prefixCls: string;
  item: MasonryItemType;
  style: JSX.CSSProperties | string | undefined;
  class?: string;
  index: number;
  column: number;
  itemRender?: (info: MasonryItemType & { index: number; column: number }) => JSX.Element;
  fresh?: boolean;
  leaving?: boolean;
  onResize?: () => void;
  itemRef?: (el: HTMLDivElement | null, owner?: HTMLDivElement) => void;
}

type MotionPhase = 'appear' | 'appear-active' | 'leave' | 'leave-active' | null;

export function MasonryItem(props: MasonryItemProps) {
  const itemPrefix = () => `${props.prefixCls}-item`;
  let el: HTMLDivElement | undefined;
  let observer: ResizeObserver | undefined;
  let observed = false;
  let rafId: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const [phase, setPhase] = createSignal<MotionPhase>(null);

  const cancelPending = () => {
    if (rafId !== undefined) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      rafId = undefined;
    }
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const scheduleFrame = (cb: () => void) => {
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(() => {
        rafId = undefined;
        cb();
      });
    } else {
      cb();
    }
  };

  const teardownObserver = () => {
    observer?.disconnect();
    observer = undefined;
    observed = false;
  };

  const setupObserver = () => {
    if (!el || observed || !props.fresh) return;
    if (typeof ResizeObserver === 'undefined') return;
    try {
      observer = new ResizeObserver(() => {
        props.onResize?.();
      });
      observer.observe(el);
      observed = true;
    } catch {
      observer = undefined;
    }
  };

  const onRef = (node: HTMLDivElement) => {
    el = node;
    props.itemRef?.(node);
    if (node) setupObserver();
    else teardownObserver();
  };

  createEffect(
    () => props.fresh,
    (fresh) => {
      if (fresh) setupObserver();
      else teardownObserver();
    },
  );

  // Fade motion is client-only. SSR/first hydration render has no motion class
  // so markup stays stable, then the appear/leave transition starts after mount.
  onSettled(() => {
    if (props.leaving) {
      setPhase('leave');
      scheduleFrame(() => setPhase('leave-active'));
    } else {
      setPhase('appear');
      scheduleFrame(() => setPhase('appear-active'));
      if (typeof setTimeout === 'function') {
        timer = setTimeout(() => {
          timer = undefined;
          setPhase(null);
        }, 320);
      }
    }
    return () => {
      cancelPending();
      teardownObserver();
      props.itemRef?.(null, el);
    };
  });

  const motionClasses = () => {
    const p = phase();
    if (!p) return undefined;
    const base = `${props.prefixCls}-item-fade`;
    return [
      p === 'appear' || p === 'appear-active' ? `${base}-appear` : `${base}-leave`,
      p === 'appear-active' && `${base}-appear-active`,
      p === 'leave-active' && `${base}-leave-active`,
    ];
  };

  const content = () =>
    props.item.children ??
    props.itemRender?.({
      ...props.item,
      index: props.index,
      column: props.column,
    });

  return (
    <div
      ref={onRef}
      style={mergeStyles(props.style, props.item.style)}
      class={[
        itemPrefix(),
        motionClasses(),
        props.class,
        props.item.className,
      ]}
    >
      {content()}
    </div>
  );
}

export default MasonryItem;
