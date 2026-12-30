import {
  children,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isNonNullable, isNumber, isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import { Panel, isPanelDescriptor } from './Panel';
import styleFn, { prepareComponentToken } from './style';
import SplitBar from './SplitBar';
import { autoPtgSizes } from './sizeUtil';
import type {
  InternalNormalizedPanel,
  Orientation,
  PanelCollapsibleResolved,
  PanelProps,
  ResizableInfo,
  ShowCollapsibleIconMode,
  SplitterClassNames,
  SplitterProps,
  SplitterStyles,
} from './interface';

const useStyle = genStyleHooks('Splitter', styleFn as (token: StyleToken) => any, {
  prefixName: 'splitter',
  prepareComponentToken,
});

function getPtg(str: string): number {
  return Number(str.slice(0, -1)) / 100;
}

function isPtg(itemSize: unknown): itemSize is string {
  return typeof itemSize === 'string' && itemSize.endsWith('%');
}

function normalizeCollapsible(
  collapsible: PanelProps['collapsible'] | undefined,
): PanelCollapsibleResolved {
  if (isPlainObject(collapsible)) {
    return {
      start: !!collapsible.start,
      end: !!collapsible.end,
      showCollapsibleIcon:
        collapsible.showCollapsibleIcon === undefined ? 'auto' : collapsible.showCollapsibleIcon,
    };
  }
  const merged = !!collapsible;
  return {
    start: merged,
    end: merged,
    showCollapsibleIcon: 'auto',
  };
}

function getGlobalPanelCollapsible(global: SplitterProps['collapsible']): PanelProps['collapsible'] | undefined {
  if (typeof global === 'boolean') return global;
  if (
    isPlainObject(global) &&
    (global.start !== undefined || global.end !== undefined || global.showCollapsibleIcon !== undefined)
  ) {
    return {
      start: global.start,
      end: global.end,
      showCollapsibleIcon: global.showCollapsibleIcon,
    };
  }
  return undefined;
}

function getShowCollapsibleIcon(
  prev: { collapsible: boolean; showCollapsibleIcon: ShowCollapsibleIconMode },
  next: { collapsible: boolean; showCollapsibleIcon: ShowCollapsibleIconMode },
): ShowCollapsibleIconMode {
  if (prev.collapsible && next.collapsible) {
    if (prev.showCollapsibleIcon === true || next.showCollapsibleIcon === true) return true;
    if (prev.showCollapsibleIcon === 'auto' || next.showCollapsibleIcon === 'auto') return 'auto';
    return false;
  }
  if (prev.collapsible) return prev.showCollapsibleIcon;
  if (next.collapsible) return next.showCollapsibleIcon;
  return false;
}

function parseFlexSize(value: number | string | undefined): string {
  if (typeof value === 'number') return `${value}px`;
  return value ?? 'auto';
}

const EMPTY_RESIZE_INFO: ResizableInfo = {
  resizable: false,
  startCollapsible: false,
  endCollapsible: false,
  showStartCollapsibleIcon: false,
  showEndCollapsibleIcon: false,
};

export function Splitter(props: SplitterProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const rootPrefixCls = () => config.prefixCls;

  // ======================== Orientation ========================
  const orientation = createMemo<Orientation>(() => {
    const o = props.orientation;
    if (o === 'horizontal' || o === 'vertical') return o;
    if (typeof props.vertical === 'boolean') return props.vertical ? 'vertical' : 'horizontal';
    const legacy = props.layout;
    if (legacy === 'horizontal' || legacy === 'vertical') return legacy;
    return 'horizontal';
  });
  const isVertical = () => orientation() === 'vertical';
  const isRTL = () => config.direction === 'rtl';
  const reverse = () => !isVertical() && isRTL();

  // ====================== Items Data ======================
  const resolved = children(() => props.children);
  const rawNodes = createMemo(() => resolved.toArray().filter(isPanelDescriptor));

  const items = createMemo<InternalNormalizedPanel[]>(() => {
    const globalCollapsible = getGlobalPanelCollapsible(props.collapsible);
    return rawNodes().map((node) => {
      const panelProps = node.props;
      return {
        props: panelProps,
        collapsible: normalizeCollapsible(
          panelProps.collapsible !== undefined ? panelProps.collapsible : globalCollapsible,
        ),
        className: panelProps.class,
        style: panelProps.style,
        resizable: panelProps.resizable ?? true,
        min: panelProps.min,
        max: panelProps.max,
        size: panelProps.size,
        defaultSize: panelProps.defaultSize,
        destroyOnHidden: panelProps.destroyOnHidden,
      };
    });
  });

  // ====================== Semantic =======================
  const resolveSemantic = <T,>(value: T | ((info: { props: SplitterProps }) => T) | undefined): T | undefined =>
    typeof value === 'function' ? (value as (info: { props: SplitterProps }) => T)({ props }) : value;

  const mergedClassNames = createMemo<SplitterClassNames>(() => {
    return resolveSemantic(props.classNames) ?? {};
  });
  const mergedStyles = createMemo<SplitterStyles>(() => {
    return resolveSemantic(props.styles) ?? {};
  });
  const draggerClassNames = createMemo(() => {
    const value = mergedClassNames().dragger;
    return typeof value === 'string' ? { default: value } : value ?? {};
  });

  // ====================== Container =======================
  const [containerSize, setContainerSize] = createSignal<number | undefined>(undefined);
  let containerEl: HTMLDivElement | undefined;

  const measureElement = (
    el: HTMLElement | undefined,
    contentRect?: { width?: number; height?: number },
    vertical: boolean = isVertical(),
  ) => {
    if (!el) return;
    const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : undefined;
    const width =
      el.offsetWidth || Math.round(rect?.width ?? 0) || Math.round(contentRect?.width ?? 0);
    const height =
      el.offsetHeight || Math.round(rect?.height ?? 0) || Math.round(contentRect?.height ?? 0);
    const size = vertical ? height : width;
    // Skip when container has no size (e.g. hidden tab panel)
    if (size === 0) return;
    if (size > 0) setContainerSize(size);
  };

  onSettled(() => {
    const el = containerEl;
    if (!el) return;
    measureElement(el);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      try {
        observer = new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.target !== containerEl) continue;
            measureElement(entry.target as HTMLElement, entry.contentRect);
          }
        });
        observer.observe(el);
      } catch {
        observer = undefined;
      }
    }
    const win = el.ownerDocument?.defaultView ?? (typeof window !== 'undefined' ? window : undefined);
    const onWinResize = () => measureElement(containerEl);
    win?.addEventListener('resize', onWinResize);
    return () => {
      observer?.disconnect();
      win?.removeEventListener('resize', onWinResize);
    };
  });

  createEffect(
    () => orientation(),
    (nextOrientation) => {
      measureElement(containerEl, undefined, nextOrientation === 'vertical');
    },
  );

  // ========================= Size =========================
  const [innerSizes, setInnerSizes] = createSignal<Array<number | string | undefined> | null>(null);

  const sizes = createMemo<Array<number | string | undefined>>(() => {
    const list = items();
    const propSizes = list.map((item) => item.size);
    if (propSizes.some(isNonNullable)) return propSizes;
    const inner = innerSizes();
    if (inner) return inner;
    return list.map((item) => item.defaultSize);
  });

  const mergedContainerSize = () => containerSize() || 0;

  const postPercentMinSizes = createMemo(() =>
    items().map((item) => {
      if (isPtg(item.min)) return getPtg(item.min);
      const size = mergedContainerSize();
      if (!size) return 0;
      const num = typeof item.min === 'number' ? item.min : Number(item.min);
      return Number.isNaN(num) ? 0 : num / size;
    }),
  );

  const postPercentMaxSizes = createMemo(() =>
    items().map((item) => {
      if (isPtg(item.max)) return getPtg(item.max);
      const size = mergedContainerSize();
      if (!size) return 1;
      const raw = item.max ?? size;
      const num = typeof raw === 'number' ? raw : Number(raw);
      return Number.isNaN(num) ? 1 : num / size;
    }),
  );

  const postPercentSizes = createMemo(() => {
    const list = items();
    const currentSizes = sizes();
    const container = mergedContainerSize();
    const ptgList: Array<number | undefined> = [];
    for (let i = 0; i < list.length; i += 1) {
      const itemSize = currentSizes[i];
      if (isPtg(itemSize)) {
        ptgList[i] = getPtg(itemSize);
      } else if (itemSize || itemSize === 0) {
        const num = Number(itemSize);
        if (!Number.isNaN(num)) {
          ptgList[i] = container ? num / container : 0;
        }
      } else {
        ptgList[i] = undefined;
      }
    }
    return autoPtgSizes(ptgList, postPercentMinSizes(), postPercentMaxSizes());
  });

  const postPxSizes = createMemo(() =>
    postPercentSizes().map((ptg) => ptg * mergedContainerSize()),
  );

  // On SSR use configured sizes; on the client use measured px sizes.
  const panelSizes = createMemo<Array<number | string | undefined>>(() =>
    containerSize() ? postPxSizes() : sizes(),
  );

  const updateSizes = (nextSizes: Array<number | string | undefined>) => {
    setInnerSizes(nextSizes);
  };

  // ====================== Resizable =======================
  const resizableInfos = createMemo<ResizableInfo[]>(() => {
    const list = items();
    const pxSizes = postPxSizes();
    const rev = reverse();
    const resizeInfos: ResizableInfo[] = [];
    for (let i = 0; i < list.length - 1; i += 1) {
      const prevItem = list[i];
      const nextItem = list[i + 1];
      const prevSize = pxSizes[i];
      const nextSize = pxSizes[i + 1];
      const prevResizable = prevItem.resizable;
      const nextResizable = nextItem.resizable;
      const mergedResizable =
        prevResizable &&
        nextResizable &&
        (prevSize !== 0 || !prevItem.min) &&
        (nextSize !== 0 || !nextItem.min);

      const prevEndCollapsible = !!prevItem.collapsible.end && prevSize > 0;
      const nextStartExpandable = !!nextItem.collapsible.start && nextSize === 0 && prevSize > 0;
      const startCollapsible = prevEndCollapsible || nextStartExpandable;
      const nextStartCollapsible = !!nextItem.collapsible.start && nextSize > 0;
      const prevEndExpandable = !!prevItem.collapsible.end && prevSize === 0 && nextSize > 0;
      const endCollapsible = nextStartCollapsible || prevEndExpandable;
      const showStartCollapsibleIcon = getShowCollapsibleIcon(
        {
          collapsible: prevEndCollapsible,
          showCollapsibleIcon: prevItem.collapsible.showCollapsibleIcon,
        },
        {
          collapsible: nextStartExpandable,
          showCollapsibleIcon: nextItem.collapsible.showCollapsibleIcon,
        },
      );
      const showEndCollapsibleIcon = getShowCollapsibleIcon(
        {
          collapsible: nextStartCollapsible,
          showCollapsibleIcon: nextItem.collapsible.showCollapsibleIcon,
        },
        {
          collapsible: prevEndExpandable,
          showCollapsibleIcon: prevItem.collapsible.showCollapsibleIcon,
        },
      );
      resizeInfos[i] = {
        resizable: mergedResizable,
        startCollapsible: !!(rev ? endCollapsible : startCollapsible),
        endCollapsible: !!(rev ? startCollapsible : endCollapsible),
        showStartCollapsibleIcon: rev ? showEndCollapsibleIcon : showStartCollapsibleIcon,
        showEndCollapsibleIcon: rev ? showStartCollapsibleIcon : showEndCollapsibleIcon,
      };
    }
    return resizeInfos;
  });

  // ======================== Resize ========================
  const getPxSizes = () => postPercentSizes().map((ptg) => ptg * mergedContainerSize());
  let cacheSizes: number[] = [];
  const cacheCollapsedSize: number[] = [];
  let movingState: { index: number; confirmed: boolean } | null = null;
  const [movingIndex, setMovingIndex] = createSignal<number | undefined>(undefined);
  let lastPxSizes: number[] | undefined;

  const updateMoving = (next: { index: number; confirmed: boolean } | null) => {
    movingState = next;
    setMovingIndex(next?.index);
  };

  const getLimitSize = (str: number | string | undefined, defaultLimit: number): number => {
    if (typeof str === 'string') {
      if (str.endsWith('%')) return getPtg(str) * mergedContainerSize();
      const parsed = Number.parseFloat(str);
      return Number.isNaN(parsed) ? defaultLimit : parsed;
    }
    return str ?? defaultLimit;
  };

  const onOffsetStart = (index: number) => {
    cacheSizes = getPxSizes();
    updateMoving({ index, confirmed: false });
  };

  const onOffsetUpdate = (index: number, offset: number): number[] => {
    let confirmedIndex: number | null = null;
    if ((!movingState || !movingState.confirmed) && offset !== 0) {
      if (offset > 0) {
        confirmedIndex = index;
        updateMoving({ index, confirmed: true });
      } else {
        for (let i = index; i >= 0; i -= 1) {
          if (cacheSizes[i] > 0 && resizableInfos()[i]?.resizable) {
            confirmedIndex = i;
            updateMoving({ index: i, confirmed: true });
            break;
          }
        }
      }
    }
    const mergedIndex = confirmedIndex ?? movingState?.index ?? index;
    const numSizes = [...cacheSizes];
    const nextIndex = mergedIndex + 1;
    const limits = items().map((item) => [item.min, item.max] as const);
    const startMinSize = getLimitSize(limits[mergedIndex]?.[0], 0);
    const endMinSize = getLimitSize(limits[nextIndex]?.[0], 0);
    const startMaxSize = getLimitSize(limits[mergedIndex]?.[1], mergedContainerSize());
    const endMaxSize = getLimitSize(limits[nextIndex]?.[1], mergedContainerSize());

    let mergedOffset = offset;
    if (numSizes[mergedIndex] + mergedOffset < startMinSize) {
      mergedOffset = startMinSize - numSizes[mergedIndex];
    }
    if (numSizes[nextIndex] - mergedOffset < endMinSize) {
      mergedOffset = numSizes[nextIndex] - endMinSize;
    }
    if (numSizes[mergedIndex] + mergedOffset > startMaxSize) {
      mergedOffset = startMaxSize - numSizes[mergedIndex];
    }
    if (numSizes[nextIndex] - mergedOffset > endMaxSize) {
      mergedOffset = numSizes[nextIndex] - endMaxSize;
    }

    numSizes[mergedIndex] += mergedOffset;
    numSizes[nextIndex] -= mergedOffset;
    updateSizes(numSizes);
    lastPxSizes = numSizes;
    return numSizes;
  };

  const onOffsetEnd = () => {
    updateMoving(null);
  };

  const collapsePanel = (index: number, type: 'start' | 'end'): number[] => {
    const currentSizes = getPxSizes();
    const adjustedType = reverse() ? (type === 'start' ? 'end' : 'start') : type;
    const currentIndex = adjustedType === 'start' ? index : index + 1;
    const targetIndex = adjustedType === 'start' ? index + 1 : index;
    const currentSize = currentSizes[currentIndex];
    const targetSize = currentSizes[targetIndex];
    const limits = items().map((item) => [item.min, item.max] as const);

    if (currentSize !== 0 && targetSize !== 0) {
      currentSizes[currentIndex] = 0;
      currentSizes[targetIndex] += currentSize;
      cacheCollapsedSize[index] = currentSize;
    } else {
      const totalSize = currentSize + targetSize;
      const currentSizeMin = getLimitSize(limits[currentIndex]?.[0], 0);
      const currentSizeMax = getLimitSize(limits[currentIndex]?.[1], mergedContainerSize());
      const targetSizeMin = getLimitSize(limits[targetIndex]?.[0], 0);
      const targetSizeMax = getLimitSize(limits[targetIndex]?.[1], mergedContainerSize());
      const limitStart = Math.max(currentSizeMin, totalSize - targetSizeMax);
      const limitEnd = Math.min(currentSizeMax, totalSize - targetSizeMin);
      const halfOffset = targetSizeMin || (limitEnd - limitStart) / 2;
      const targetCacheCollapsedSize = cacheCollapsedSize[index];
      const currentCacheCollapsedSize = totalSize - targetCacheCollapsedSize;
      const shouldUseCache =
        targetCacheCollapsedSize &&
        targetCacheCollapsedSize <= targetSizeMax &&
        targetCacheCollapsedSize >= targetSizeMin &&
        currentCacheCollapsedSize <= currentSizeMax &&
        currentCacheCollapsedSize >= currentSizeMin;
      if (shouldUseCache) {
        currentSizes[targetIndex] = targetCacheCollapsedSize;
        currentSizes[currentIndex] = currentCacheCollapsedSize;
      } else {
        currentSizes[currentIndex] -= halfOffset;
        currentSizes[targetIndex] += halfOffset;
      }
    }
    updateSizes(currentSizes);
    lastPxSizes = currentSizes;
    return currentSizes;
  };

  // ======================== Events ========================
  const onInternalResizeStart = (index: number) => {
    onOffsetStart(index);
    lastPxSizes = postPxSizes().slice();
    props.onResizeStart?.(postPxSizes().slice());
  };

  const onInternalResizeUpdate = (index: number, offset: number, lazyEnd?: boolean) => {
    const nextSizes = onOffsetUpdate(index, offset);
    if (lazyEnd) {
      props.onResizeEnd?.(nextSizes);
    } else {
      props.onResize?.(nextSizes);
    }
  };

  const onInternalResizeEnd = (lazyEnd?: boolean) => {
    onOffsetEnd();
    if (!lazyEnd) {
      props.onResizeEnd?.(lastPxSizes ? [...lastPxSizes] : postPxSizes());
    }
  };

  const onInternalCollapse = (index: number, type: 'start' | 'end') => {
    const nextSizes = collapsePanel(index, type);
    props.onResize?.(nextSizes);
    props.onResizeEnd?.(nextSizes);
    const collapsed = nextSizes.map((size) => Math.abs(size) < Number.EPSILON);
    props.onCollapse?.(collapsed, nextSizes);
  };

  // ======================== Stack ========================
  const stackSizes = createMemo(() => {
    const ptgSizes = postPercentSizes();
    const list = items();
    const mergedSizes: number[] = [];
    let stack = 0;
    for (let i = 0; i < list.length; i += 1) {
      stack += ptgSizes[i] ?? 0;
      mergedSizes.push(stack);
    }
    return mergedSizes;
  });

  const collapsibleMotion = () => {
    const c = props.collapsible;
    return isPlainObject(c) ? !!c.motion : false;
  };

  const collapsibleIcon = () => {
    const c = props.collapsible;
    if (isPlainObject(c) && c.icon) return c.icon;
    return props.collapsibleIcon;
  };

  // ======================== Styles ========================
  const rootClasses = createMemo(() => [
    hashId(),
    prefixCls(),
    `${prefixCls()}-${orientation()}`,
    props.class,
    props.rootClassName,
    isRTL() && `${prefixCls()}-rtl`,
    mergedClassNames().root,
  ]);

  const rootStyle = createMemo(() => mergeStyles(mergedStyles().root, props.style));

  const setContainerRef = (el: HTMLDivElement) => {
    containerEl = el;
    const ref = props.ref;
    if (typeof ref === 'function') ref(el);
    else if (ref && typeof ref === 'object') ref.nativeElement = el;
  };

  const hasSize = (size: number | string | undefined) => size !== undefined;

  return (
    <div ref={setContainerRef as any} style={rootStyle()} class={rootClasses()}>
      <For each={rawNodes()}>
        {(node, index) => {
          const size = () => panelSizes()[index()];
          const isCollapsed = () => {
            const s = size();
            return s === 0 || (typeof s === 'string' && Number.parseFloat(s) === 0);
          };
          const panelClassName = () => [
            `${prefixCls()}-panel`,
            {
              [`${prefixCls()}-panel-hidden`]: isCollapsed(),
              [`${prefixCls()}-panel-transition`]:
                collapsibleMotion() && movingIndex() === undefined,
            },
            mergedClassNames().panel,
            node.props.class,
          ];
          const panelStyle = () => {
            const currentSize = size();
            return mergeStyles(mergedStyles().panel, node.props.style, {
              'flex-basis': hasSize(currentSize) ? parseFlexSize(currentSize) : 'auto',
              'flex-grow': hasSize(currentSize) ? 0 : 1,
            });
          };
          const destroyOnHidden = () => node.props.destroyOnHidden ?? props.destroyOnHidden;
          const info = () => resizableInfos()[index()] ?? EMPTY_RESIZE_INFO;
          const hasSplitBar = () => index() < items().length - 1;

          const prevStackSize = () => {
            const sizes = stackSizes();
            const prev = sizes[index() - 1];
            return Number.isFinite(prev) ? prev : 0;
          };
          const nextStackSize = () => {
            const sizes = stackSizes();
            const next = sizes[index() + 1];
            return Number.isFinite(next) ? next : 1;
          };
          const ariaMin = () => {
            const mins = postPercentMinSizes();
            const maxs = postPercentMaxSizes();
            const ariaMinStart = prevStackSize() + (mins[index()] ?? 0);
            const ariaMinEnd = nextStackSize() - (maxs[index() + 1] ?? 1);
            const ariaMaxStart = prevStackSize() + (maxs[index()] ?? 1);
            const ariaMaxEnd = nextStackSize() - (mins[index() + 1] ?? 0);
            return {
              now: (stackSizes()[index()] ?? 0) * 100,
              min: Math.max(ariaMinStart, ariaMinEnd) * 100,
              max: Math.min(ariaMaxStart, ariaMaxEnd) * 100,
            };
          };

          return (
            <>
              <div class={panelClassName()} style={panelStyle()}>
                <Show when={!(destroyOnHidden() && isCollapsed())}>{node.props.children}</Show>
              </div>
              <Show when={hasSplitBar()}>
                <SplitBar
                  prefixCls={prefixCls()}
                  rootPrefixCls={rootPrefixCls()}
                  vertical={isVertical()}
                  index={index()}
                  active={movingIndex() === index()}
                  ariaNow={ariaMin().now}
                  ariaMin={ariaMin().min}
                  ariaMax={ariaMin().max}
                  resizable={info().resizable}
                  draggerIcon={props.draggerIcon}
                  draggerStyle={mergedStyles().dragger}
                  draggerClassName={draggerClassNames()}
                  collapsibleIcon={collapsibleIcon()}
                  startCollapsible={info().startCollapsible}
                  endCollapsible={info().endCollapsible}
                  showStartCollapsibleIcon={info().showStartCollapsibleIcon}
                  showEndCollapsibleIcon={info().showEndCollapsibleIcon}
                  onDraggerDoubleClick={props.onDraggerDoubleClick}
                  onOffsetStart={onInternalResizeStart}
                  onOffsetUpdate={(idx, offsetX, offsetY, lazyEnd) => {
                    let offset = isVertical() ? offsetY : offsetX;
                    if (reverse()) offset = -offset;
                    onInternalResizeUpdate(idx, offset, lazyEnd);
                  }}
                  onOffsetEnd={onInternalResizeEnd}
                  onCollapse={onInternalCollapse}
                  lazy={props.lazy}
                  containerSize={containerSize() ?? 0}
                />
              </Show>
            </>
          );
        }}
      </For>
      <Show when={isNumber(movingIndex())}>
        <div
          aria-hidden="true"
          class={[
            `${prefixCls()}-mask`,
            `${prefixCls()}-mask-${orientation()}`,
          ]}
        />
      </Show>
    </div>
  );
}

Splitter.Panel = Panel;

export default Splitter;
