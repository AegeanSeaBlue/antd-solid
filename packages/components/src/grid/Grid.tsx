import { createMemo, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { isNumber, isPlainObject, isNonNullable } from '../_util/is';
import { mergeStyles, normalizeStyle } from '../_util/style';
import { useConfig } from '../theme/context';
import { RowContext } from './RowContext';
import {
  responsiveArray,
  responsiveArrayReversed,
  useBreakpointInternal,
  useGutter,
  useBreakpoint as usePublicBreakpoint,
  type Breakpoint,
  type Gutter,
  type ResponsiveLike,
  type ScreenMap,
} from './useBreakpoint';
import { useGridColStyle, useGridRowStyle } from './style';

export type RowAlign = 'top' | 'middle' | 'bottom' | 'stretch';
export type RowJustify = 'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly';
export type ColSpanType = number | string;
export type FlexType = number | string;

export interface ColSize {
  flex?: FlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
}

export interface RowProps {
  gutter?: Gutter | [Gutter, Gutter];
  align?: RowAlign | ResponsiveLike<RowAlign>;
  justify?: RowJustify | ResponsiveLike<RowJustify>;
  wrap?: boolean;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
  ref?: (el: HTMLDivElement) => void;
}

export interface ColProps extends Partial<Record<Breakpoint, ColSpanType | ColSize>> {
  flex?: FlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
  ref?: (el: HTMLDivElement) => void;
}

function getMergedPropByScreen<T extends string>(
  oriProp: T | ResponsiveLike<T> | undefined,
  screen: ScreenMap | null,
): T | '' {
  if (typeof oriProp === 'string') return oriProp;
  if (isPlainObject(oriProp)) {
    for (const breakpoint of responsiveArray) {
      if (!screen || !screen[breakpoint]) continue;
      const curVal = (oriProp as ResponsiveLike<T>)[breakpoint];
      if (curVal !== undefined) return curVal;
    }
  }
  return '';
}

function parseFlex(flex: FlexType): string {
  if (flex === 'auto') return '1 1 auto';
  if (typeof flex === 'number') return `${flex} ${flex} auto`;
  if (/^\d+(\.\d+)?(px|em|rem|%)$/.test(String(flex))) return `0 0 ${flex}`;
  return String(flex);
}

export function Row(props: RowProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useGridRowStyle(() => props.prefixCls);

  const needsBreakpoints = () =>
    isPlainObject(props.align) ||
    isPlainObject(props.justify) ||
    (Array.isArray(props.gutter) ? props.gutter.some(isPlainObject) : isPlainObject(props.gutter));

  const screens = useBreakpointInternal(true, null, needsBreakpoints);

  const gutters = createMemo(() => useGutter(props.gutter, screens()));

  const mergedAlign = () => getMergedPropByScreen(props.align, screens());
  const mergedJustify = () => getMergedPropByScreen(props.justify, screens());

  const rowClasses = () => [
    prefixCls(),
    {
      [`${prefixCls()}-no-wrap`]: props.wrap === false,
      [`${prefixCls()}-${mergedJustify()}`]: !!mergedJustify(),
      [`${prefixCls()}-${mergedAlign()}`]: !!mergedAlign(),
      [`${prefixCls()}-rtl`]: config.direction === 'rtl',
    },
    props.class,
    hashId(),
  ];

  const rowStyle = () => {
    const [gutterH, gutterV] = gutters();
    const base: Record<string, any> = {};
    if (gutterH) {
      base['margin-inline'] = isNumber(gutterH)
        ? `${gutterH / -2}px`
        : `calc(${gutterH} / -2)`;
    }
    if (gutterV !== undefined) {
      base['row-gap'] = typeof gutterV === 'number' ? `${gutterV}px` : gutterV;
    }
    return mergeStyles(base, props.style);
  };

  const rowContext = {
    gutter: gutters,
    wrap: () => props.wrap,
  };

  return (
    <RowContext value={rowContext}>
      <div id={props.id} ref={(el) => props.ref?.(el)} class={rowClasses()} style={rowStyle()}>
        {props.children}
      </div>
    </RowContext>
  );
}

export function Col(props: ColProps) {
  const config = useConfig();
  const context = useContext(RowContext);
  const { prefixCls, hashId, token } = useGridColStyle(() => props.prefixCls);

  const colVarName = (name: string) => `--${token().rootPrefixCls}-col-${name}`;

  const colClasses = () => {
    const cls = prefixCls();
    const classes: Record<string, any> = {
      [`${cls}-${props.span}`]: props.span !== undefined,
      [`${cls}-order-${props.order}`]: !!props.order,
      [`${cls}-offset-${props.offset}`]: !!props.offset,
      [`${cls}-push-${props.push}`]: !!props.push,
      [`${cls}-pull-${props.pull}`]: !!props.pull,
      [`${cls}-rtl`]: config.direction === 'rtl',
    };

    for (const size of responsiveArrayReversed) {
      const propSize = (props as any)[size];
      let sizeProps: ColSize = {};
      if (isNumber(propSize)) {
        sizeProps.span = propSize;
      } else if (isPlainObject(propSize)) {
        sizeProps = propSize as ColSize;
      }
      classes[`${cls}-${size}-${sizeProps.span}`] = isNonNullable(sizeProps.span);
      classes[`${cls}-${size}-order-${sizeProps.order}`] =
        !!sizeProps.order || sizeProps.order === 0;
      classes[`${cls}-${size}-offset-${sizeProps.offset}`] =
        !!sizeProps.offset || sizeProps.offset === 0;
      classes[`${cls}-${size}-push-${sizeProps.push}`] =
        !!sizeProps.push || sizeProps.push === 0;
      classes[`${cls}-${size}-pull-${sizeProps.pull}`] =
        !!sizeProps.pull || sizeProps.pull === 0;
      if (sizeProps.flex !== undefined && (sizeProps.flex || sizeProps.flex === 0)) {
        classes[`${cls}-${size}-flex`] = true;
      }
    }

    return [cls, classes, props.class, hashId()];
  };

  const colStyle = () => {
    const base: Record<string, any> = {};
    const gutter = context.gutter()[0];
    if (gutter) {
      base['padding-inline'] = isNumber(gutter)
        ? `${gutter / 2}px`
        : `calc(${gutter} / 2)`;
    }
    if (props.flex !== undefined && (props.flex || props.flex === 0)) {
      base.flex = parseFlex(props.flex);
      if (context.wrap() === false && base['min-width'] === undefined) {
        base['min-width'] = 0;
      }
    }

    const sizeStyle: Record<string, any> = {};
    for (const size of responsiveArrayReversed) {
      const propSize = (props as any)[size];
      let sizeProps: ColSize = {};
      if (isNumber(propSize)) {
        sizeProps.span = propSize;
      } else if (isPlainObject(propSize)) {
        sizeProps = propSize as ColSize;
      }
      if (sizeProps.flex !== undefined && (sizeProps.flex || sizeProps.flex === 0)) {
        sizeStyle[colVarName(`${size}-flex`)] = parseFlex(sizeProps.flex);
      }
    }

    const userStyle = props.style ? normalizeStyle(props.style) : {};
    return { ...base, ...userStyle, ...sizeStyle };
  };

  return (
    <div id={props.id} ref={(el) => props.ref?.(el)} class={colClasses()} style={colStyle()}>
      {props.children}
    </div>
  );
}

export const Grid = {
  useBreakpoint: usePublicBreakpoint,
};

export { usePublicBreakpoint as useBreakpoint };
export type { Breakpoint, Gutter, ResponsiveLike, ScreenMap };
export default Grid;
