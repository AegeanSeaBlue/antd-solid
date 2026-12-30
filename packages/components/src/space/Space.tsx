import { children, createMemo, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import styleFn from './style';

export type SpaceSize = 'small' | 'middle' | 'large' | number;

export interface SpaceProps {
  size?: SpaceSize | [SpaceSize, SpaceSize];
  direction?: 'horizontal' | 'vertical';
  align?: 'start' | 'end' | 'center' | 'baseline';
  wrap?: boolean;
  split?: JSX.Element;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
}

const useStyle = genStyleHooks('Space', styleFn as (token: StyleToken) => any, {
  prefixName: 'space',
});

export function Space(props: SpaceProps) {
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);

  const resolved = children(() => props.children);
  const items = createMemo(() => resolved.toArray());

  const sizeValue = (size: SpaceSize): number => {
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

  const gaps = (): [number, number] => {
    const size = props.size ?? 'small';
    if (Array.isArray(size)) {
      return [sizeValue(size[0]), sizeValue(size[1])];
    }
    const n = sizeValue(size);
    return [n, n];
  };

  const style = () => {
    const [horizontal, vertical] = gaps();
    const verticalLayout = props.direction === 'vertical';
    const gapStyle: JSX.CSSProperties = verticalLayout
      ? { 'row-gap': `${horizontal}px` }
      : { 'column-gap': `${horizontal}px`, ...(props.wrap ? { 'row-gap': `${vertical}px` } : {}) };
    return mergeStyles(props.style, gapStyle);
  };

  return (
    <div
      id={props.id}
      class={[
        hashId(),
        prefixCls(),
        props.direction === 'vertical' && `${prefixCls()}-vertical`,
        props.align && `${prefixCls()}-align-${props.align}`,
        props.wrap && `${prefixCls()}-wrap`,
        props.class,
      ]}
      style={style()}
    >
      <For each={items()}>
        {(item, index) => (
          <>
            <Show when={index() > 0 && props.split}>
              <span class={`${prefixCls()}-split`}>{props.split}</span>
            </Show>
            <div class={`${prefixCls()}-item`}>{item}</div>
          </>
        )}
      </For>
    </div>
  );
}

export default Space;
