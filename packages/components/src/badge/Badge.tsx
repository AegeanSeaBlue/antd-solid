import { children as resolveChildren, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPresetColor } from '../_util/color';
import { isPlainObject } from '../_util/is';
import { mergeStyles, toCssLength } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';

export type BadgeStatus = 'success' | 'processing' | 'default' | 'error' | 'warning';
export type BadgeSize = 'default' | 'small' | 'medium';
export type BadgeSemanticValue<T> = T | ((info: { props: BadgeProps }) => T);

export interface BadgeClassNames {
  root?: string;
  indicator?: string;
}
export interface BadgeStyles {
  root?: JSX.CSSProperties | string;
  indicator?: JSX.CSSProperties | string;
}

export interface BadgeProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: BadgeSemanticValue<BadgeClassNames>;
  styles?: BadgeSemanticValue<BadgeStyles>;
  children?: JSX.Element;
  count?: number | string | JSX.Element | null;
  overflowCount?: number;
  dot?: boolean;
  size?: BadgeSize;
  showZero?: boolean;
  title?: string | null | false;
  status?: BadgeStatus;
  text?: JSX.Element;
  color?: string;
  offset?: [number | string, number | string];
  scrollNumberPrefixCls?: string;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Badge', styleFn as (token: StyleToken) => any, {
  prefixName: 'badge',
  prepareComponentToken,
});

function BadgeImpl(props: BadgeProps) {
  // Badge.Ribbon is attached below.
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const resolvedChildren = resolveChildren(() => props.children);
  const hasChildren = () => resolvedChildren.toArray().length > 0;
  const count = () => (props.count === undefined ? null : props.count);
  const overflowCount = () => props.overflowCount ?? 99;
  const size = () => props.size ?? 'medium';
  const showZero = () => props.showZero ?? false;

  const numberedDisplayCount = () => {
    const c = count();
    return typeof c === 'number' && c > overflowCount() ? `${overflowCount()}+` : c;
  };

  const isZero = () => numberedDisplayCount() === '0' || numberedDisplayCount() === 0 || props.text === '0' || props.text === 0;
  const ignoreCount = () => count() === null || (isZero() && !showZero());
  const hasStatus = () => (props.status != null || props.color != null) && ignoreCount();
  const hasStatusValue = () => props.status != null || !isZero();
  const isStatusBadge = () => !hasChildren() && hasStatus() && (!!props.text || hasStatusValue());

  const resolveSemantic = <T,>(value: BadgeSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: BadgeProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const offsetStyle = (): JSX.CSSProperties => {
    const offset = props.offset;
    if (!offset) return {};
    const horizontal = Number.parseFloat(String(offset[0]));
    const vertical = offset[1];
    return {
      'margin-top': typeof vertical === 'number' ? `${vertical}px` : vertical,
      'inset-inline-end': Number.isNaN(horizontal) ? -0 : `${-horizontal}px`,
    } as JSX.CSSProperties;
  };

  const mergedStyle = () => mergeStyles(offsetStyle(), props.style);
  const showAsDot = () => !!props.dot && !isZero();
  const mergedCount = () => (showAsDot() ? '' : numberedDisplayCount());
  const isHidden = () => {
    const mc = mergedCount();
    const isEmpty = mc === null || mc === undefined || mc === '';
    return (isEmpty || (isZero() && !showZero())) && !showAsDot();
  };

  const titleNode = () => {
    if (props.title === null || props.title === false) return undefined;
    if (props.title !== undefined) return props.title;
    const living = count();
    return typeof living === 'string' || typeof living === 'number' ? String(living) : undefined;
  };

  const isInternalColor = () => isPresetColor(props.color, false);
  const statusCls = () => [
    cn().indicator,
    hasStatus() && `${prefixCls()}-status-dot`,
    props.status && `${prefixCls()}-status-${props.status}`,
    isInternalColor() && `${prefixCls()}-color-${props.color}`,
  ];
  const statusStyle = () => {
    if (props.color && !isInternalColor()) {
      return { color: props.color, background: props.color };
    }
    return {};
  };
  const badgeClass = () => [
    prefixCls(),
    hashId(),
    hasStatus() && `${prefixCls()}-status`,
    !hasChildren() && `${prefixCls()}-not-a-wrapper`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    props.class,
    props.rootClassName,
    cn().root,
  ];

  const showStatusText = () => {
    const text = props.text;
    if (text === undefined || text === null || text === false) return false;
    if (text === 0) return showZero();
    return text !== true && text !== '';
  };

  const statusTextNode = (
    <Show when={showStatusText()}>
      <span
        class={`${prefixCls()}-status-text`}
        style={isStatusBadge() ? { color: (sty().root as any)?.color } : undefined}
      >
        {props.text}
      </span>
    </Show>
  );

  const scrollNumberCls = () => [
    cn().indicator,
    showAsDot() && `${prefixCls()}-dot`,
    !showAsDot() && `${prefixCls()}-count`,
    !showAsDot() && size() === 'small' && `${prefixCls()}-count-sm`,
    !showAsDot() && mergedCount() && String(mergedCount()).length > 1 && `${prefixCls()}-multiple-words`,
    props.status && `${prefixCls()}-status-${props.status}`,
    isInternalColor() && `${prefixCls()}-color-${props.color}`,
  ];

  const scrollStyle = () => {
    const base = mergeStyles(offsetStyle(), (sty() as any).indicator);
    if (props.color && !isInternalColor()) base.background = props.color;
    return base;
  };

  const displayNode = () => {
    const mc = count();
    if (!isPlainObject(mc)) return undefined;
    return mc as any;
  };

  return (
    <Show
      when={!isStatusBadge()}
      fallback={
        <span
          ref={props.ref}
          id={props.id}
          class={badgeClass()}
          style={mergeStyles(offsetStyle(), (sty() as any).root, props.style)}
        >
          <span class={statusCls()} style={mergeStyles((sty() as any).indicator, statusStyle())} />
          {statusTextNode}
        </span>
      }
    >
      <span ref={props.ref} id={props.id} class={badgeClass()} style={mergeStyles((sty() as any).root, props.style)}>
        {resolvedChildren()}
        <Show when={!isHidden()}>
          <sup
            class={[`${config.prefixCls}-scroll-number`, scrollNumberCls()]}
            style={scrollStyle()}
            title={titleNode()}
            data-show={!isHidden()}
          >
            {showAsDot() ? (
              ''
            ) : displayNode() ? (
              displayNode()
            ) : typeof mergedCount() === 'number' || typeof mergedCount() === 'string' ? (
              /^\d+$/.test(String(mergedCount())) ? (
                <bdi>
                  <For each={String(mergedCount()).split('')}>
                    {(digit) => <span class={`${config.prefixCls}-scroll-number-only-unit`}>{digit}</span>}
                  </For>
                </bdi>
              ) : (
                mergedCount()
              )
            ) : (
              mergedCount()
            )}
          </sup>
        </Show>
        {statusTextNode}
      </span>
    </Show>
  );
}

/* ------------------------------- Ribbon -------------------------------- */

export interface BadgeRibbonProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  color?: string;
  text?: JSX.Element;
  placement?: 'start' | 'end';
  children?: JSX.Element;
  id?: string;
}

export function BadgeRibbon(props: BadgeRibbonProps) {
  const config = useConfig();
  const { hashId } = useStyle(() => props.prefixCls);
  const rootPrefix = () => config.prefixCls;
  const prefix = () => `${rootPrefix()}-ribbon`;
  const wrapper = () => `${prefix()}-wrapper`;
  const placement = () => props.placement ?? 'end';
  const isInternalColor = () => isPresetColor(props.color, false);
  const isRtl = () => config.direction === 'rtl';

  return (
    <div
      id={props.id}
      class={[wrapper(), hashId(), props.class, props.rootClassName]}
      style={mergeStyles(props.style)}
    >
      <div
        class={[
          prefix(),
          `${prefix()}-placement-${placement()}`,
          isInternalColor() && `${prefix()}-color-${props.color}`,
          isRtl() && `${prefix()}-rtl`,
        ]}
        style={
          props.color && !isInternalColor()
            ? { background: props.color, color: props.color }
            : undefined
        }
      >
        <Show when={props.text !== undefined}>
          <span class={`${prefix()}-content`}>{props.text}</span>
        </Show>
        <div class={`${prefix()}-corner`} />
      </div>
      {props.children}
    </div>
  );
}

export type BadgeComponent = ((props: BadgeProps) => JSX.Element) & {
  Ribbon: typeof BadgeRibbon;
};

export const Badge = Object.assign(BadgeImpl, { Ribbon: BadgeRibbon }) as BadgeComponent;

// keep toCssLength available for inline style consumers
void toCssLength;

export default Badge;
