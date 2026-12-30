import { children as resolveChildren, createMemo, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isNumber, isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import { matchScreen } from '../avatar/Avatar';
import { useBreakpoint, type Breakpoint, type ResponsiveLike } from '../grid/useBreakpoint';
import styleFn, { prepareComponentToken } from './style';

export type DescriptionsSize = 'default' | 'middle' | 'medium' | 'small';
export type DescriptionsLayout = 'horizontal' | 'vertical';
export type DescriptionsSpanType = number | 'filled' | ResponsiveLike<number>;

export interface DescriptionsItemType {
  key?: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  span?: DescriptionsSpanType;
  className?: string;
  style?: JSX.CSSProperties | string;
  labelStyle?: JSX.CSSProperties | string;
  contentStyle?: JSX.CSSProperties | string;
  classNames?: { label?: string; content?: string };
  styles?: { label?: JSX.CSSProperties | string; content?: JSX.CSSProperties | string };
  [key: string]: any;
}

export interface DescriptionsItemProps extends DescriptionsItemType {
  prefixCls?: string;
  description?: JSX.Element;
  colon?: boolean;
}

const ITEM_MARKER = '__ANTD_SOLID_DESCRIPTIONS_ITEM__';

export interface DescriptionsItemDescriptor {
  [ITEM_MARKER]: true;
  props: DescriptionsItemProps;
}

function DescriptionsItem(props: DescriptionsItemProps): JSX.Element {
  return { [ITEM_MARKER]: true, props } as unknown as JSX.Element;
}

function isItemDescriptor(node: unknown): node is DescriptionsItemDescriptor {
  return !!node && typeof node === 'object' && (node as any)[ITEM_MARKER] === true;
}

export interface DescriptionsClassNames {
  root?: string;
  header?: string;
  title?: string;
  extra?: string;
  label?: string;
  content?: string;
}
export interface DescriptionsStyles {
  root?: JSX.CSSProperties | string;
  header?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  extra?: JSX.CSSProperties | string;
  label?: JSX.CSSProperties | string;
  content?: JSX.CSSProperties | string;
}
export type DescriptionsSemanticValue<T> = T | ((info: { props: DescriptionsProps }) => T);

export interface DescriptionsProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: DescriptionsSemanticValue<DescriptionsClassNames>;
  styles?: DescriptionsSemanticValue<DescriptionsStyles>;
  title?: JSX.Element;
  extra?: JSX.Element;
  column?: number | Partial<Record<Breakpoint, number>>;
  colon?: boolean;
  bordered?: boolean;
  layout?: DescriptionsLayout;
  size?: DescriptionsSize;
  labelStyle?: JSX.CSSProperties | string;
  contentStyle?: JSX.CSSProperties | string;
  items?: DescriptionsItemType[];
  children?: JSX.Element;
  id?: string;
  ref?: (api: { nativeElement: HTMLElement | undefined }) => void;
}

const useStyle = genStyleHooks('Descriptions', styleFn as (token: StyleToken) => any, {
  prefixName: 'descriptions',
  prepareComponentToken,
});

const DEFAULT_COLUMN_MAP: Record<Breakpoint, number> = {
  xxxl: 4,
  xxl: 3,
  xl: 3,
  lg: 3,
  md: 3,
  sm: 2,
  xs: 1,
};

function matchColumn(screens: any, map?: Partial<Record<Breakpoint, number>>): number | undefined {
  return matchScreen(screens, map);
}

interface RenderItem extends DescriptionsItemType {
  _span: number;
  _filled?: boolean;
}

function useRows(column: number, items: RenderItem[]): RenderItem[][] {
  const rows: RenderItem[][] = [];
  let tmpRow: RenderItem[] = [];
  let count = 0;
  for (const item of items) {
    if (item._filled) {
      tmpRow.push(item);
      rows.push(tmpRow);
      tmpRow = [];
      count = 0;
      continue;
    }
    const span = item._span || 1;
    if (count + span >= column) {
      const rest = column - count;
      tmpRow.push(span > rest ? { ...item, _span: rest } : item);
      rows.push(tmpRow);
      tmpRow = [];
      count = 0;
    } else {
      tmpRow.push(item);
      count += span;
    }
  }
  if (tmpRow.length) rows.push(tmpRow);
  return rows.map((row) => {
    const total = row.reduce((sum, i) => sum + (i._span || 1), 0);
    if (total < column && row.length) {
      const last = row[row.length - 1];
      row = [
        ...row.slice(0, -1),
        { ...last, _span: (last._span || 1) + (column - total) },
      ];
    }
    return row;
  });
}

export function Descriptions(props: DescriptionsProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const screens = useBreakpoint();

  const resolveSemantic = <T,>(value: DescriptionsSemanticValue<T> | undefined): T =>
    (typeof value === 'function'
      ? (value as (info: { props: DescriptionsProps }) => T)({ props })
      : value) ?? ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const mergedColumn = createMemo(() => {
    if (isNumber(props.column)) return Math.max(1, props.column);
    return (
      matchColumn(screens(), isPlainObject(props.column) ? (props.column as any) : undefined) ??
      matchColumn(screens(), DEFAULT_COLUMN_MAP) ??
      3
    );
  });

  const mergedSize = () => {
    const s = props.size ?? config.componentSize ?? 'medium';
    return s === 'middle' ? 'medium' : s;
  };

  const resolved = resolveChildren(() => props.children);

  const rawItems = createMemo<DescriptionsItemType[]>(() => {
    if (props.items) return props.items;
    return resolved
      .toArray()
      .filter(isItemDescriptor)
      .map((desc) => {
        const p = desc.props;
        return {
          ...p,
          children: p.children ?? p.description,
        };
      });
  });

  const renderItems = createMemo<RenderItem[]>(() => {
    const cols = mergedColumn();
    return rawItems().map((item) => {
      const spanProp = item.span ?? 1;
      if (spanProp === 'filled') return { ...item, _span: cols, _filled: true };
      let span: number;
      if (isNumber(spanProp)) span = spanProp;
      else {
        span = matchScreen(screens(), spanProp as any) ?? 1;
      }
      return { ...item, _span: Math.max(1, Math.min(span, cols)) };
    });
  });

  const rows = createMemo(() => useRows(mergedColumn(), renderItems()));
  const isVertical = () => props.layout === 'vertical';
  const bordered = () => !!props.bordered;
  const colon = () => props.colon !== false;

  const labelStyle = (item: DescriptionsItemType) =>
    mergeStyles(props.labelStyle, sty().label, item.labelStyle, item.styles?.label);
  const contentStyle = (item: DescriptionsItemType) =>
    mergeStyles(props.contentStyle, sty().content, item.contentStyle, item.styles?.content);
  const labelClass = (item: DescriptionsItemType) => [
    `${prefixCls()}-item-label`,
    !colon() && `${prefixCls()}-item-no-colon`,
    cn().label,
    item.classNames?.label,
  ];

  const renderRow = (row: RenderItem[]) => {
    const borderedHorizontal = (
      <tr class={`${prefixCls()}-row`}>
        <For each={row}>
          {(item) => (
            <>
              <th
                colspan={item._span}
                class={labelClass(item)}
                style={labelStyle(item)}
              >
                {item.label}
              </th>
              <td
                colspan={item._span * 2 - 1}
                class={[`${prefixCls()}-item-content`, cn().content, item.classNames?.content]}
                style={contentStyle(item)}
              >
                {item.children}
              </td>
            </>
          )}
        </For>
      </tr>
    );
    const borderedVertical = (
      <>
        <tr class={`${prefixCls()}-row`}>
          <For each={row}>
            {(item) => (
              <th
                colspan={item._span * 2}
                class={labelClass(item)}
                style={labelStyle(item)}
              >
                {item.label}
              </th>
            )}
          </For>
        </tr>
        <tr class={`${prefixCls()}-row`}>
          <For each={row}>
            {(item) => (
              <td
                colspan={item._span * 2}
                class={[`${prefixCls()}-item-content`, cn().content, item.classNames?.content]}
                style={contentStyle(item)}
              >
                {item.children}
              </td>
            )}
          </For>
        </tr>
      </>
    );
    const plainVertical = (
      <>
        <tr class={`${prefixCls()}-row`}>
          <For each={row}>
            {(item) => (
              <td colspan={item._span} class={`${prefixCls()}-item`}>
                <span class={labelClass(item)} style={labelStyle(item)}>
                  {item.label}
                </span>
              </td>
            )}
          </For>
        </tr>
        <tr class={`${prefixCls()}-row`}>
          <For each={row}>
            {(item) => (
              <td colspan={item._span} class={`${prefixCls()}-item`}>
                <span
                  class={[`${prefixCls()}-item-content`, cn().content, item.classNames?.content]}
                  style={contentStyle(item)}
                >
                  {item.children}
                </span>
              </td>
            )}
          </For>
        </tr>
      </>
    );
    const plainHorizontal = (
      <tr class={`${prefixCls()}-row`}>
        <For each={row}>
          {(item) => (
            <td
              colspan={item._span}
              class={[`${prefixCls()}-item`, item.className]}
              style={mergeStyles(item.style)}
            >
              <span class={`${prefixCls()}-item-container`}>
                <span class={labelClass(item)} style={labelStyle(item)}>
                  {item.label}
                </span>
                <span
                  class={[`${prefixCls()}-item-content`, cn().content, item.classNames?.content]}
                  style={contentStyle(item)}
                >
                  {item.children}
                </span>
              </span>
            </td>
          )}
        </For>
      </tr>
    );

    return (
      <Show when={bordered()} fallback={
        <Show when={isVertical()} fallback={plainHorizontal}>
          {plainVertical}
        </Show>
      }>
        <Show when={isVertical()} fallback={borderedHorizontal}>
          {borderedVertical}
        </Show>
      </Show>
    );
  };

  let nativeElement: HTMLElement | undefined;

  return (
    <div
      ref={(el) => {
        nativeElement = el;
        props.ref?.({ nativeElement: el });
      }}
      id={props.id}
      class={[
        prefixCls(),
        hashId(),
        cn().root,
        mergedSize() === 'medium' && `${prefixCls()}-medium`,
        mergedSize() === 'small' && `${prefixCls()}-small`,
        bordered() && `${prefixCls()}-bordered`,
        config.direction === 'rtl' && `${prefixCls()}-rtl`,
        props.class,
        props.rootClassName,
      ]}
      style={mergeStyles((sty() as any).root, props.style)}
    >
      <Show when={props.title || props.extra}>
        <div class={[`${prefixCls()}-header`, cn().header]} style={sty().header}>
          <Show when={props.title}>
            <div class={[`${prefixCls()}-title`, cn().title]} style={sty().title}>
              {props.title}
            </div>
          </Show>
          <Show when={props.extra}>
            <div class={[`${prefixCls()}-extra`, cn().extra]} style={sty().extra}>
              {props.extra}
            </div>
          </Show>
        </div>
      </Show>
      <div class={`${prefixCls()}-view`}>
        <table>
          <tbody>
            <For each={rows()}>{(row) => renderRow(row)}</For>
          </tbody>
        </table>
      </div>
    </div>
  );
}

Descriptions.Item = DescriptionsItem;

export const DescriptionsItemComponent = DescriptionsItem;
export const Description = DescriptionsItem;

export default Descriptions;
