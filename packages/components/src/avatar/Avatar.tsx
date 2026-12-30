import {
  children as resolveChildren,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  useContext,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { useConfig } from '../theme/context';
import { isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { responsiveArray, useBreakpointInternal, type Breakpoint, type ScreenMap } from '../grid/useBreakpoint';
import styleFn, { prepareComponentToken } from './style';

export type AvatarSize = 'small' | 'middle' | 'medium' | 'large' | number | Partial<Record<Breakpoint, number>>;
export type AvatarShape = 'circle' | 'square';

const AvatarContext = createContext<{ size?: AvatarSize; shape?: AvatarShape }>({});

export function matchScreen<T>(screens: ScreenMap | null | undefined, map?: Partial<Record<Breakpoint, T>>): T | undefined {
  if (!screens || !map) return undefined;
  for (const breakpoint of responsiveArray) {
    if (screens[breakpoint] && map[breakpoint] !== undefined) return map[breakpoint];
  }
  return undefined;
}

export interface AvatarProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  shape?: AvatarShape;
  size?: AvatarSize;
  src?: string | JSX.Element;
  srcSet?: string;
  icon?: JSX.Element;
  alt?: string;
  draggable?: boolean | 'true' | 'false';
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  gap?: number;
  children?: JSX.Element;
  onError?: () => boolean | void;
  id?: string;
  onClick?: (e: MouseEvent) => void;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Avatar', styleFn as (token: StyleToken) => any, {
  prefixName: 'avatar',
  prepareComponentToken,
});

export function Avatar(props: AvatarProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const ctx = useContext(AvatarContext);
  const resolvedChildren = resolveChildren(() => props.children);

  const [scale, setScale] = createSignal(1);
  const [mounted, setMounted] = createSignal(false);
  const [isImgExist, setIsImgExist] = createSignal(true);

  let avatarEl: HTMLElement | undefined;
  let stringEl: HTMLElement | undefined;
  let observer: ResizeObserver | undefined;

  const rawSize = createMemo<AvatarSize>(
    () => props.size ?? ctx.size ?? config.componentSize ?? 'medium',
  );
  const isResponsiveSize = () => isPlainObject(rawSize());
  const screens = useBreakpointInternal(true, null, isResponsiveSize);
  const hasIcon = () => props.icon !== undefined && props.icon !== null && props.icon !== false;
  const hasImageElement = () => props.src !== undefined && typeof props.src !== 'string';

  const setScaleParam = () => {
    if (!stringEl || !avatarEl) return;
    const childrenWidth = stringEl.offsetWidth;
    const nodeWidth = avatarEl.offsetWidth;
    const gap = props.gap ?? 4;
    if (childrenWidth !== 0 && nodeWidth !== 0 && gap * 2 < nodeWidth) {
      setScale(nodeWidth - gap * 2 < childrenWidth ? (nodeWidth - gap * 2) / childrenWidth : 1);
    }
  };

  onSettled(() => {
    setMounted(true);
    if (stringEl && avatarEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(setScaleParam);
      observer.observe(avatarEl);
      observer.observe(stringEl);
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', setScaleParam);
    }
    setScaleParam();
    return () => {
      observer?.disconnect();
      observer = undefined;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('resize', setScaleParam);
      }
    };
  });

  createEffect(
    () => [props.src, props.srcSet] as const,
    () => {
      setIsImgExist(true);
      setScale(1);
    },
  );
  createEffect(
    () => props.gap,
    () => setScaleParam(),
  );

  const size = () => rawSize();
  const mergedShape = () => props.shape ?? ctx.shape ?? 'circle';

  const responsiveSizeStyle = (): JSX.CSSProperties => {
    const s = size();
    if (!screens() || !isPlainObject(s)) return {};
    const current = matchScreen(screens(), s as Partial<Record<Breakpoint, number>>);
    if (current === undefined) return {};
    return {
      width: `${current}px`,
      height: `${current}px`,
      fontSize: `${hasIcon() || resolvedChildren() ? current / 2 : 18}px`,
    } as JSX.CSSProperties;
  };

  const sizeStyle = (): JSX.CSSProperties => {
    const s = size();
    return typeof s === 'number'
      ? {
          width: `${s}px`,
          height: `${s}px`,
          fontSize: `${hasIcon() ? s / 2 : 18}px`,
        } as JSX.CSSProperties
      : {};
  };

  const handleImgError = () => {
    const errorFlag = props.onError?.();
    if (errorFlag !== false) setIsImgExist(false);
  };

  const cls = () =>
    [
      prefixCls(),
      hashId(),
      typeof size() === 'string' && size() === 'large' && `${prefixCls()}-lg`,
      typeof size() === 'string' && size() === 'small' && `${prefixCls()}-sm`,
      `${prefixCls()}-${mergedShape()}`,
      (hasImageElement() || (typeof props.src === 'string' && props.src && isImgExist())) &&
        `${prefixCls()}-image`,
      hasIcon() && `${prefixCls()}-icon`,
      props.class,
      props.rootClassName,
    ];

  const content = () => {
    if (typeof props.src === 'string' && isImgExist()) {
      return (
        <img
          src={props.src}
          srcset={props.srcSet}
          draggable={props.draggable as any}
          alt={props.alt}
          crossorigin={props.crossOrigin}
          onError={handleImgError}
        />
      );
    }
    if (hasImageElement()) return props.src as JSX.Element;
    if (hasIcon()) return props.icon;
    if (mounted() || scale() !== 1) {
      return (
        <span
          ref={(el) => {
            stringEl = el;
          }}
          class={`${prefixCls()}-string`}
          style={{ transform: `scale(${scale()})` }}
        >
          {resolvedChildren()}
        </span>
      );
    }
    return (
      <span
        ref={(el) => {
          stringEl = el;
        }}
        class={`${prefixCls()}-string`}
        style={{ opacity: 0 }}
      >
        {resolvedChildren()}
      </span>
    );
  };

  return (
    <span
      ref={(el) => {
        avatarEl = el;
        props.ref?.(el);
      }}
      id={props.id}
      class={cls()}
      style={mergeStyles(sizeStyle(), responsiveSizeStyle(), props.style)}
      onClick={(e) => props.onClick?.(e)}
    >
      {content()}
    </span>
  );
}

/* ----------------------------- Avatar.Group ----------------------------- */

export interface AvatarGroupProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  maxCount?: number;
  maxStyle?: JSX.CSSProperties | string;
  max?: {
    count?: number;
    style?: JSX.CSSProperties | string;
    popover?: any;
  };
  size?: AvatarSize;
  shape?: AvatarShape;
  maxPopoverPlacement?: string;
  maxPopoverTrigger?: string;
  children?: JSX.Element;
  id?: string;
  ref?: (api: { nativeElement: HTMLElement | undefined }) => void;
}

function AvatarGroupInner(props: AvatarGroupProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const groupPrefix = () => `${prefixCls()}-group`;
  const resolved = resolveChildren(() => props.children);
  let nativeEl: HTMLElement | undefined;

  const maxCount = () => props.max?.count ?? props.maxCount;
  const childList = () => resolved.toArray();
  const visible = () => {
    const max = maxCount();
    const list = childList();
    return max && max < list.length ? list.slice(0, max) : list;
  };
  const hiddenCount = () => {
    const max = maxCount();
    const list = childList();
    return max && max < list.length ? list.length - max : 0;
  };

  return (
    <div
      ref={(el) => {
        nativeEl = el;
        props.ref?.({ nativeElement: el });
      }}
      id={props.id}
      class={[
        groupPrefix(),
        hashId(),
        config.direction === 'rtl' && `${groupPrefix()}-rtl`,
        props.class,
        props.rootClassName,
      ]}
      style={mergeStyles(props.style)}
    >
      <For each={visible()}>{(child) => child}</For>
      <Show when={hiddenCount() > 0}>
        <Avatar prefixCls={props.prefixCls} style={props.max?.style ?? props.maxStyle}>
          +{hiddenCount()}
        </Avatar>
      </Show>
    </div>
  );
}

export function AvatarGroup(props: AvatarGroupProps) {
  const value = {
    get size() {
      return props.size;
    },
    get shape() {
      return props.shape;
    },
  };

  return (
    <AvatarContext value={value}>
      <AvatarGroupInner {...props} />
    </AvatarContext>
  );
}

export type AvatarComponent = ((props: AvatarProps) => JSX.Element) & {
  Group: typeof AvatarGroup;
};

export const AvatarRoot = Object.assign(Avatar, { Group: AvatarGroup }) as AvatarComponent;

export default AvatarRoot;
