import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import styleFn from './style';

export type FlexAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch';
export type FlexJustify = 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
export type FlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse';
export type FlexGap = 'small' | 'middle' | 'large' | number;

export interface FlexProps {
  vertical?: boolean;
  wrap?: FlexWrap | boolean;
  justify?: FlexJustify;
  align?: FlexAlign;
  gap?: FlexGap | [FlexGap, FlexGap];
  flex?: string | number;
  component?: string | ((props: any) => JSX.Element);
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
}

const useStyle = genStyleHooks('Flex', styleFn as (token: StyleToken) => any, {
  prefixName: 'flex',
});

const JUSTIFY_MAP: Record<FlexJustify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  'space-between': 'space-between',
  'space-around': 'space-around',
  'space-evenly': 'space-evenly',
};

const ALIGN_MAP: Record<FlexAlign, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
  stretch: 'stretch',
};

export function Flex(props: FlexProps) {
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);

  const sizeValue = (size: FlexGap): number => {
    const t = token();
    if (typeof size === 'number') return size;
    switch (size) {
      case 'small':
        return t.marginXS;
      case 'middle':
        return t.margin;
      case 'large':
        return t.marginLG;
      default:
        return t.marginXS;
    }
  };

  const style = () => {
    const gap = props.gap;
    const css: Record<string, any> = {};
    if (gap !== undefined) {
      const [row, column] = Array.isArray(gap)
        ? [sizeValue(gap[0]), sizeValue(gap[1])]
        : [sizeValue(gap), sizeValue(gap)];
      if (props.vertical) {
        css['row-gap'] = `${row}px`;
      } else {
        css['column-gap'] = `${column}px`;
        if (props.wrap) css['row-gap'] = `${row}px`;
      }
    }
    if (props.justify) css['justify-content'] = JUSTIFY_MAP[props.justify];
    if (props.align) css['align-items'] = ALIGN_MAP[props.align];
    if (props.flex !== undefined) {
      css['flex'] = typeof props.flex === 'number' ? `${props.flex}` : props.flex;
    }
    const wrap = props.wrap === true ? 'wrap' : props.wrap === false ? 'nowrap' : props.wrap;
    if (wrap) css['flex-wrap'] = wrap;
    return mergeStyles(props.style, css);
  };

  return (
    <Dynamic
      component={props.component ?? 'div'}
      id={props.id}
      class={[
        hashId(),
        prefixCls(),
        props.vertical && `${prefixCls()}-vertical`,
        props.class,
      ]}
      style={style()}
    >
      {props.children}
    </Dynamic>
  );
}

export default Flex;
