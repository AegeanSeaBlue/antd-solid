import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isNumber, isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import {
  responsiveArray,
  useBreakpoint,
  useGutter,
  type Breakpoint,
  type Gutter,
  type ResponsiveLike,
  type ScreenMap,
} from '../grid/useBreakpoint';
import styleFn from './style';
import MasonryItem from './MasonryItem';

export type MasonryKey = string | number;

export interface MasonryItemType<T = any> {
  key?: MasonryKey;
  column?: number;
  height?: number;
  children?: JSX.Element;
  data?: T;
  className?: string;
  style?: JSX.CSSProperties | string;
  [key: string]: any;
}

export interface MasonryClassNames {
  root?: string;
  item?: string;
}

export interface MasonryStyles {
  root?: JSX.CSSProperties | string;
  item?: JSX.CSSProperties | string;
}

export type MasonrySemanticValue<T> = T | ((info: { props: MasonryProps<any> }) => T);

export interface MasonryProps<ItemDataType = any> {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: MasonrySemanticValue<MasonryClassNames>;
  styles?: MasonrySemanticValue<MasonryStyles>;
  /** Spacing between items. */
  gutter?: Gutter | [Gutter, Gutter];
  items?: MasonryItemType<ItemDataType>[];
  itemRender?: (
    itemInfo: MasonryItemType<ItemDataType> & { index: number; column: number },
  ) => JSX.Element;
  /** Number of columns or responsive breakpoint map. */
  columns?: number | ResponsiveLike<number>;
  /** Triggered when the item layout order/columns change. */
  onLayoutChange?: (
    sortInfo: Array<MasonryItemType<ItemDataType> & { column: number }>,
  ) => void;
  /** Re-measure when individual item size changes. */
  fresh?: boolean;
  id?: string;
  onLoad?: (event: Event) => void;
  onError?: (event: Event) => void;
  ref?:
    | ((el: HTMLDivElement) => void)
    | {
        nativeElement?: HTMLDivElement | null;
      };
}

type HeightData = [MasonryKey, number, number | undefined];
interface Position {
  column: number;
  top: number;
}

interface LeavingItem {
  id: number;
  key: MasonryKey;
  item: MasonryItemType;
  index: number;
  column: number;
  top: number;
}

const useStyle = genStyleHooks('Masonry', styleFn as (token: StyleToken) => any, {
  prefixName: 'masonry',
});

function isSameHeights(a: HeightData[], b: HeightData[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i][0] !== b[i][0] || a[i][1] !== b[i][1] || a[i][2] !== b[i][2]) return false;
  }
  return true;
}

function toNumber(value: number | string | undefined, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

export function Masonry<ItemDataType = any>(props: MasonryProps<ItemDataType>) {
  const config = useConfig();
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);

  const rootPrefixCls = () => config.prefixCls;
  const varName = (name: string) => `--${rootPrefixCls()}-masonry-${name}`;
  const varRef = (name: string) => `var(${varName(name)})`;

  // ======================== Breakpoint ========================
  const screens = useBreakpoint();
  const gutters = createMemo(() => useGutter(props.gutter ?? 0, screens()));

  const horizontalGutter = () => toNumber(gutters()[0], 0);
  const verticalGutter = () => {
    const v = gutters()[1];
    return v === undefined ? horizontalGutter() : toNumber(v, 0);
  };

  const columnCount = createMemo(() => {
    const columns = props.columns;
    if (columns === undefined) return 3;
    if (isNumber(columns)) return Math.max(1, Math.floor(columns));
    if (isPlainObject(columns)) {
      const current: ScreenMap = screens() ?? {};
      const matching = responsiveArray.find(
        (bp) => current[bp] && (columns as ResponsiveLike<number>)[bp] !== undefined,
      );
      if (matching) return Math.max(1, Math.floor((columns as any)[matching]));
      return Math.max(1, Math.floor((columns as any).xs ?? 1));
    }
    return 3;
  });

  // ========================== Items ==========================
  const mergedItems = createMemo<MasonryItemType<ItemDataType>[]>(() => props.items ?? []);

  const resolveSemantic = <T,>(
    value: T | ((info: { props: MasonryProps<ItemDataType> }) => T) | undefined,
  ): T | undefined =>
    typeof value === 'function'
      ? (value as (info: { props: MasonryProps<ItemDataType> }) => T)({ props })
      : value;

  const mergedClassNames = createMemo<MasonryClassNames>(
    () => resolveSemantic(props.classNames) ?? {},
  );
  const mergedStyles = createMemo<MasonryStyles>(
    () => resolveSemantic(props.styles) ?? {},
  );

  // ======================= Refs & Measure =======================
  const itemRefs = new Map<MasonryKey, HTMLDivElement>();
  const setItemRef = (
    key: MasonryKey,
    el: HTMLDivElement | null,
    owner?: HTMLDivElement,
  ) => {
    if (el) itemRefs.set(key, el);
    else if (!owner || itemRefs.get(key) === owner) itemRefs.delete(key);
  };

  const [itemHeights, setItemHeights] = createSignal<HeightData[]>([]);
  let rafId: number | undefined;

  const collectItemSize = () => {
    const list = mergedItems();
    const next: HeightData[] = list.map((item, index) => {
      const key = item.key ?? index;
      const el = itemRefs.get(key);
      const rect =
        el && typeof el.getBoundingClientRect === 'function'
          ? el.getBoundingClientRect()
          : undefined;
      return [key, rect ? rect.height : 0, item.column] as HeightData;
    });
    if (!isSameHeights(itemHeights(), next)) setItemHeights(next);
  };

  const scheduleCollect = () => {
    if (typeof requestAnimationFrame === 'function') {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = undefined;
        collectItemSize();
      });
    } else {
      collectItemSize();
    }
  };

  // Re-measure whenever items or column count change (after render).
  createEffect(
    () => {
      mergedItems();
      columnCount();
    },
    () => {
      scheduleCollect();
    },
  );

  let containerEl: HTMLDivElement | undefined;
  const setContainerRef = (el: HTMLDivElement) => {
    containerEl = el;
    const ref = props.ref;
    if (typeof ref === 'function') ref(el);
    else if (ref && typeof ref === 'object') ref.nativeElement = el;
  };

  onSettled(() => {
    const el = containerEl;
    scheduleCollect();

    let resizeObserver: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== 'undefined') {
      try {
        resizeObserver = new ResizeObserver(() => scheduleCollect());
        resizeObserver.observe(el);
      } catch {
        resizeObserver = undefined;
      }
    }
    const win = el?.ownerDocument?.defaultView ?? (typeof window !== 'undefined' ? window : undefined);
    const onWinResize = () => scheduleCollect();
    win?.addEventListener('resize', onWinResize);

    const onImageLoad = () => scheduleCollect();
    el?.addEventListener('load', onImageLoad, true);
    el?.addEventListener('error', onImageLoad, true);

    return () => {
      if (rafId !== undefined && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = undefined;
      }
      resizeObserver?.disconnect();
      win?.removeEventListener('resize', onWinResize);
      el?.removeEventListener('load', onImageLoad, true);
      el?.removeEventListener('error', onImageLoad, true);
    };
  });

  // ====================== Positions ======================
  const layout = createMemo(() => {
    const cols = columnCount();
    const gutter = verticalGutter();
    const heights = itemHeights();
    const columnHeights = new Array<number>(cols).fill(0);
    const positions = new Map<MasonryKey, Position>();
    for (let i = 0; i < heights.length; i += 1) {
      const [key, height, itemColumn] = heights[i];
      let targetColumn =
        itemColumn ?? columnHeights.indexOf(Math.min(...columnHeights));
      targetColumn = Math.min(targetColumn, cols - 1);
      if (targetColumn < 0) targetColumn = 0;
      const top = columnHeights[targetColumn];
      positions.set(key, { column: targetColumn, top });
      columnHeights[targetColumn] += height + gutter;
    }
    const totalHeight = Math.max(0, Math.max(...columnHeights) - gutter);
    return { positions, totalHeight };
  });

  const positions = () => layout().positions;
  const totalHeight = () => layout().totalHeight;

  // ====================== Leaving items ======================
  const lastPositions = new Map<MasonryKey, Position>();
  createEffect(
    () => positions(),
    (pos) => {
      lastPositions.clear();
      pos.forEach((value, key) => lastPositions.set(key, value));
    },
  );

  const [leaving, setLeaving] = createSignal<LeavingItem[]>([]);
  const leaveTimers = new Map<number, ReturnType<typeof setTimeout>>();
  let leaveSeq = 0;
  let previousItems: Array<{ key: MasonryKey; item: MasonryItemType<ItemDataType>; index: number }> = [];

  createEffect(
    () =>
      mergedItems().map((item, index) => ({
        key: item.key ?? index,
        item,
        index,
      })),
    (current) => {
      const currentKeys = new Set(current.map((entry) => entry.key));
      const removed = previousItems.filter((entry) => !currentKeys.has(entry.key));
      previousItems = current;
      if (!removed.length) return;
      const added: LeavingItem[] = [];
      for (const entry of removed) {
        const pos = lastPositions.get(entry.key);
        if (!pos) continue;
        leaveSeq += 1;
        const id = leaveSeq;
        added.push({
          id,
          key: entry.key,
          item: entry.item,
          index: entry.index,
          column: pos.column,
          top: pos.top,
        });
        if (typeof setTimeout === 'function') {
          const timer = setTimeout(() => {
            leaveTimers.delete(id);
            setLeaving((list) => list.filter((item) => item.id !== id));
          }, 320);
          leaveTimers.set(id, timer);
        }
      }
      setLeaving((list) => [
        ...list.filter((entry) => currentKeys.has(entry.key)),
        ...added,
      ]);
    },
  );

  onSettled(() => () => {
    leaveTimers.forEach((timer) => clearTimeout(timer));
    leaveTimers.clear();
  });

  // ==================== Layout callback ====================
  let lastLayoutSignature = '';
  createEffect(
    () => {
      const list = mergedItems();
      const pos = positions();
      if (!props.onLayoutChange || list.length === 0) return null;
      const entries: Array<{ item: MasonryItemType<ItemDataType>; key: MasonryKey; column: number }> = [];
      for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        const key = item.key ?? i;
        const position = pos.get(key);
        if (!position) return null;
        entries.push({ item, key, column: position.column });
      }
      return {
        signature: entries.map((entry) => `${String(entry.key)}:${entry.column}`).join('|'),
        entries,
      };
    },
    (result) => {
      if (!result) return;
      if (result.signature === lastLayoutSignature) return;
      lastLayoutSignature = result.signature;
      props.onLayoutChange?.(
        result.entries.map(({ item, column }) => ({ ...item, column })),
      );
    },
  );

  // ========================= Styles =========================
  const itemStyleFor = (column: number, top: number | undefined): JSX.CSSProperties => {
    const horizontal = horizontalGutter();
    const css: Record<string, any> = {
      [varName('item-width')]: `calc((100% + ${horizontal}px) / ${columnCount()})`,
      'inset-inline-start': `calc(${varRef('item-width')} * ${column})`,
      width: `calc(${varRef('item-width')} - ${horizontal}px)`,
      position: 'absolute',
    };
    if (top !== undefined) css.top = `${top}px`;
    return css as JSX.CSSProperties;
  };

  const rootClass = () => [
    prefixCls(),
    mergedClassNames().root,
    props.rootClassName,
    props.class,
    hashId(),
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
  ];

  const rootStyle = () =>
    mergeStyles(
      { height: `${totalHeight()}px` },
      mergedStyles().root,
      props.style,
    );

  const onLoad = (event: Event) => {
    scheduleCollect();
    props.onLoad?.(event);
  };
  const onError = (event: Event) => {
    scheduleCollect();
    props.onError?.(event);
  };

  return (
    <div
      id={props.id}
      ref={setContainerRef}
      class={rootClass()}
      style={rootStyle()}
      onLoad={onLoad}
      onError={onError}
    >
      <For each={mergedItems()}>
        {(item, index) => {
          const itemKey = () => item.key ?? index();
          const position = () => positions().get(itemKey());
          const column = () => position()?.column ?? 0;
          const style = () =>
            mergeStyles(
              itemStyleFor(column(), position()?.top),
              mergedStyles().item,
            );
          return (
            <MasonryItem
              prefixCls={prefixCls()}
              item={item}
              style={style()}
              class={mergedClassNames().item}
              index={index()}
              column={column()}
              itemRender={props.itemRender}
              fresh={props.fresh}
              onResize={scheduleCollect}
              itemRef={(el, owner) => setItemRef(itemKey(), el, owner)}
            />
          );
        }}
      </For>
      <For each={leaving()}>
        {(entry) => (
          <MasonryItem
            prefixCls={prefixCls()}
            item={entry.item}
            style={mergeStyles(
              itemStyleFor(entry.column, entry.top),
              mergedStyles().item,
            )}
            class={mergedClassNames().item}
            index={entry.index}
            column={entry.column}
            itemRender={props.itemRender}
            leaving
          />
        )}
      </For>
    </div>
  );
}

Masonry.displayName = 'Masonry';

export default Masonry;
