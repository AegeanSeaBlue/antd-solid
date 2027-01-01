import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  Show,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import WatermarkContext, { type WatermarkContextProps } from './context';
import { getClips, FontGap } from './useClips';
import {
  getCanvasFont,
  getContentLines,
  getPixelRatio,
  getStyleStr,
  reRendering,
  type WatermarkContent,
  type WatermarkFont,
} from './utils';

export type { WatermarkFont, WatermarkText, WatermarkContent } from './utils';

export interface WatermarkProps {
  zIndex?: number;
  rotate?: number;
  width?: number;
  height?: number;
  image?: string;
  content?: WatermarkContent | WatermarkContent[];
  font?: WatermarkFont;
  style?: JSX.CSSProperties | string;
  class?: string;
  className?: string;
  rootClassName?: string;
  gap?: [number, number];
  offset?: [number, number];
  children?: JSX.Element;
  inherit?: boolean;
  onRemove?: () => void;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

const DEFAULT_GAP_X = 100;
const DEFAULT_GAP_Y = 100;
const WATERMARK_Z_INDEX_OFFSET = 1;
const fixedStyle = {
  position: 'relative',
  overflow: 'hidden',
} as const;

interface WatermarkInfo {
  url: string;
  width: number;
}

export function Watermark(props: WatermarkProps) {
  const config = useConfig();
  const token = () => config.token;

  const mergedStyle = () =>
    mergeStyles(fixedStyle, props.style);

  const mergedZIndex = () => props.zIndex ?? token().zIndexPopupBase - WATERMARK_Z_INDEX_OFFSET;

  const mergedFont = () => {
    const font = props.font ?? {};
    return {
      color: font.color ?? token().colorFill,
      fontSize: font.fontSize ?? token().fontSizeLG,
      fontWeight: font.fontWeight ?? 400,
      fontStyle: font.fontStyle ?? 'normal',
      fontFamily: font.fontFamily ?? 'sans-serif',
      textAlign: font.textAlign ?? 'center',
    } as WatermarkFont;
  };

  const contentLines = createMemo(() => getContentLines(props.content, mergedFont()));
  const gap = () => props.gap ?? [DEFAULT_GAP_X, DEFAULT_GAP_Y];
  const gapX = () => gap()[0] ?? DEFAULT_GAP_X;
  const gapY = () => gap()[1] ?? DEFAULT_GAP_Y;
  const gapXCenter = () => gapX() / 2;
  const gapYCenter = () => gapY() / 2;
  const offsetLeft = () => props.offset?.[0] ?? gapXCenter();
  const offsetTop = () => props.offset?.[1] ?? gapYCenter();

  const markStyle = () => {
    const merged: Record<string, any> = {
      zIndex: mergedZIndex(),
      position: 'absolute',
      left: 0,
      top: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      backgroundRepeat: 'repeat',
    };
    let positionLeft = offsetLeft() - gapXCenter();
    let positionTop = offsetTop() - gapYCenter();
    if (positionLeft > 0) {
      merged.left = `${positionLeft}px`;
      merged.width = `calc(100% - ${positionLeft}px)`;
      positionLeft = 0;
    }
    if (positionTop > 0) {
      merged.top = `${positionTop}px`;
      merged.height = `calc(100% - ${positionTop}px)`;
      positionTop = 0;
    }
    merged.backgroundPosition = `${positionLeft}px ${positionTop}px`;
    return merged;
  };

  const [container, setContainer] = createSignal<HTMLElement | undefined>(undefined);
  const [subElements, setSubElements] = createSignal<Set<HTMLElement>>(new Set());
  const [watermarkInfo, setWatermarkInfo] = createSignal<WatermarkInfo | null>(null);
  const watermarkMap = new Map<HTMLElement, HTMLDivElement>();

  const targetElements = () => {
    const list: HTMLElement[] = [];
    const c = container();
    if (c) list.push(c);
    subElements().forEach((el) => list.push(el));
    return list;
  };

  const isWatermarkEle = (ele: Node): boolean => {
    for (const value of watermarkMap.values()) {
      if (value === ele) return true;
    }
    return false;
  };

  const appendWatermark = (base64Url: string, markWidth: number, holder: HTMLElement) => {
    if (!holder) return undefined;
    const exist = watermarkMap.get(holder);
    if (!exist) {
      const newEle = document.createElement('div');
      watermarkMap.set(holder, newEle);
    }
    const watermarkEle = watermarkMap.get(holder)!;
    watermarkEle.setAttribute(
      'style',
      getStyleStr({
        ...markStyle(),
        backgroundImage: `url('${base64Url}')`,
        backgroundSize: `${Math.floor(markWidth)}px`,
        visibility: 'visible !important',
      }),
    );
    watermarkEle.removeAttribute('class');
    watermarkEle.removeAttribute('hidden');
    if (watermarkEle.parentElement !== holder) {
      if (exist && props.onRemove) {
        props.onRemove();
      }
      holder.append(watermarkEle);
    }
    return watermarkEle;
  };

  const removeWatermark = (holder: HTMLElement) => {
    const ele = watermarkMap.get(holder);
    if (ele && holder) {
      holder.removeChild(ele);
    }
    watermarkMap.delete(holder);
  };

  const getMarkSize = (ctx: CanvasRenderingContext2D): [number, number] => {
    let defaultWidth = 120;
    let defaultHeight = 64;
    if (!props.image && ctx.measureText) {
      const lines = contentLines();
      if (lines.length) {
        const sizes = lines.map(({ text, font: lineFont }) => {
          ctx.font = getCanvasFont(lineFont);
          const metrics = ctx.measureText(text);
          const fontSize = Number(lineFont.fontSize) || 16;
          const ascent = metrics.fontBoundingBoxAscent ?? fontSize;
          const descent = metrics.fontBoundingBoxDescent ?? 0;
          return [metrics.width, ascent + descent];
        });
        defaultWidth = Math.ceil(Math.max(...sizes.map((size) => size[0])));
        defaultHeight = Math.ceil(sizes.reduce((total, size) => total + size[1], 0)) + (lines.length - 1) * FontGap;
      } else {
        defaultWidth = 0;
        defaultHeight = 0;
      }
    }
    return [props.width ?? defaultWidth, props.height ?? defaultHeight];
  };

  const renderWatermark = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ratio = getPixelRatio();
    const [markWidth, markHeight] = getMarkSize(ctx);
    const drawCanvas = (drawContent: any) => {
      const lines = contentLines();
      const params: [any, number, number, number, number, number, number] = [
        drawContent || ([] as any),
        props.rotate ?? -22,
        ratio,
        markWidth,
        markHeight,
        gapX(),
        gapY(),
      ];
      if (!drawContent && lines.length === 0) {
        params[0] = lines;
      }
      const [url, clipWidth] = getClips(...params);
      const prev = watermarkInfo();
      if (!prev || prev.url !== url || prev.width !== clipWidth) {
        setWatermarkInfo({ url, width: clipWidth });
      }
    };
    const lines = contentLines();
    if (props.image) {
      if (typeof Image === 'undefined') {
        drawCanvas(lines);
        return;
      }
      const img = new Image();
      img.onload = () => drawCanvas(img);
      img.onerror = () => drawCanvas(lines);
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.src = props.image;
    } else {
      drawCanvas(lines);
    }
  };

  let rafId: number | null = null;
  const syncWatermark = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (rafId !== null) return;
    renderWatermark();
    rafId = window.requestAnimationFrame
      ? window.requestAnimationFrame(() => {
          rafId = null;
        })
      : (setTimeout(() => {
          rafId = null;
        }, 16) as unknown as number);
  };

  // Render watermark when props change.
  createEffect(
    () => {
      void props.rotate;
      void mergedZIndex();
      void props.width;
      void props.height;
      void props.image;
      void contentLines();
      void gapX();
      void gapY();
      void offsetLeft();
      void offsetTop();
    },
    () => {
      syncWatermark();
    },
  );

  // Append watermark to target elements.
  createEffect(
    () => [watermarkInfo(), targetElements()] as const,
    ([info, targets]) => {
      if (!info) return;
      targets.forEach((holder) => appendWatermark(info.url, info.width, holder));
    },
  );

  // Observe DOM mutations on target elements.
  createEffect(
    () => targetElements(),
    (targets) => {
    if (typeof MutationObserver === 'undefined' || targets.length === 0) return;
    const instance = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (reRendering(mutation, isWatermarkEle)) {
          syncWatermark();
        } else if (mutation.target === container() && mutation.attributeName === 'style') {
          const keyStyles = Object.keys(fixedStyle);
          const el = container();
          if (!el) return;
          const style = mergedStyle() as Record<string, any>;
          for (let i = 0; i < keyStyles.length; i += 1) {
            const key = keyStyles[i];
            const oriValue = style[key];
            const currentValue = el.style[key as any];
            if (oriValue && oriValue !== currentValue) {
              el.style[key as any] = oriValue;
            }
          }
        }
      });
    });
    targets.forEach((target) =>
      instance.observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class'],
      }),
    );
    onCleanup(() => {
      instance.takeRecords();
      instance.disconnect();
    });
    },
  );

  onCleanup(() => {
    if (rafId !== null && typeof window !== 'undefined' && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(rafId);
    }
    watermarkMap.forEach((ele, holder) => {
      if (ele.parentElement === holder) holder.removeChild(ele);
    });
    watermarkMap.clear();
  });

  const watermarkContext: WatermarkContextProps = {
    add(ele: HTMLElement) {
      setSubElements((prev) => {
        if (prev.has(ele)) return prev;
        const clone = new Set(prev);
        clone.add(ele);
        return clone;
      });
    },
    remove(ele: HTMLElement) {
      removeWatermark(ele);
      setSubElements((prev) => {
        if (!prev.has(ele)) return prev;
        const clone = new Set(prev);
        clone.delete(ele);
        return clone;
      });
    },
  };

  const childNode = () => (
    <Show when={props.inherit !== false} fallback={props.children}>
      <WatermarkContext value={watermarkContext}>{props.children}</WatermarkContext>
    </Show>
  );

  return (
    <div
      ref={(el) => {
        setContainer(el);
        props.ref?.(el);
      }}
      id={props.id}
      class={[props.class, props.className, props.rootClassName]}
      style={mergedStyle()}
    >
      {childNode()}
    </div>
  );
}

export default Watermark;
