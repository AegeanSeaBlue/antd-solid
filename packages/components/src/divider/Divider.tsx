import { children, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import styleFn from './style';

export type DividerType = 'horizontal' | 'vertical';
export type DividerOrientation = 'left' | 'right' | 'center' | 'start' | 'end';
export type DividerSize = 'small' | 'middle' | 'large';

export interface DividerProps {
  type?: DividerType;
  dashed?: boolean;
  plain?: boolean;
  orientation?: DividerOrientation;
  orientationMargin?: string | number;
  size?: DividerSize;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
}

const useStyle = genStyleHooks('Divider', styleFn as (token: StyleToken) => any, {
  prefixName: 'divider',
});

export function Divider(props: DividerProps) {
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);
  const resolved = children(() => props.children);
  const type = () => props.type ?? 'horizontal';

  const hasText = () => {
    if (type() === 'vertical') return false;
    const c = resolved();
    return c !== undefined && c !== null && c !== false && c !== '' && !(Array.isArray(c) && c.length === 0);
  };

  const orientation = () => {
    const o = props.orientation ?? 'center';
    return o === 'left' ? 'start' : o === 'right' ? 'end' : o;
  };

  const marginStyle = (): JSX.CSSProperties | undefined => {
    const o = orientation();
    if (props.orientationMargin === undefined || o === 'center' || type() === 'vertical') {
      return undefined;
    }
    const value = typeof props.orientationMargin === 'number'
      ? `${props.orientationMargin}px`
      : props.orientationMargin;
    return o === 'start'
      ? { 'margin-inline-start': value }
      : { 'margin-inline-end': value };
  };

  const sizeStyle = (): JSX.CSSProperties | undefined => {
    if (!props.size) return undefined;
    const map: Record<DividerSize, number> = {
      small: token().marginSM,
      middle: token().margin,
      large: token().marginLG,
    };
    return { 'margin-block': `${map[props.size]}px 0` };
  };

  const mergedStyle = () => mergeStyles(props.style, marginStyle(), sizeStyle());

  return (
    <div
      id={props.id}
      role="separator"
      aria-orientation={type() === 'vertical' ? 'vertical' : 'horizontal'}
      class={[
        hashId(),
        prefixCls(),
        `${prefixCls()}-${type()}`,
        props.dashed && `${prefixCls()}-dashed`,
        hasText() && `${prefixCls()}-with-text`,
        hasText() && `${prefixCls()}-with-text-${orientation()}`,
        props.plain && `${prefixCls()}-plain`,
        props.class,
      ]}
      style={mergedStyle()}
    >
      <Show when={hasText()}>
        <span class={`${prefixCls()}-inner-text`}>{resolved()}</span>
      </Show>
    </div>
  );
}

export default Divider;
