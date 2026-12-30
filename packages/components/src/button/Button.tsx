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
import { Dynamic } from '@solidjs/web';
import { LoadingOutlined } from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { cx } from '../_util/classNames';
import { showWaveEffect, useWaveStyle } from '../_util/wave';
import type { WaveEffectInfo, WaveTriggerType } from '../theme/interface';
import styleFn, { prepareComponentToken } from './style';
import { useConfig } from '../theme/context';

export type ButtonType = 'default' | 'primary' | 'dashed' | 'text' | 'link';
export type ButtonVariant = 'outlined' | 'dashed' | 'solid' | 'filled' | 'text' | 'link';
export type ButtonColor =
  | 'default'
  | 'primary'
  | 'danger'
  | 'link'
  | 'blue'
  | 'purple'
  | 'cyan'
  | 'green'
  | 'magenta'
  | 'pink'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'volcano'
  | 'geekblue'
  | 'gold'
  | 'lime';
export type ButtonShape = 'default' | 'round' | 'circle' | 'square';
export type ButtonSize = 'large' | 'middle' | 'small';
export type ButtonIconPlacement = 'start' | 'end';

export interface ButtonLoadingConfig {
  /** Delay in milliseconds before entering the loading state. */
  delay?: number;
  /** Custom loading icon; defaults to `LoadingOutlined`. */
  icon?: JSX.Element;
}

export interface ButtonProps {
  type?: ButtonType;
  variant?: ButtonVariant;
  color?: ButtonColor;
  danger?: boolean;
  ghost?: boolean;
  shape?: ButtonShape;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean | ButtonLoadingConfig;
  disabled?: boolean;
  icon?: JSX.Element;
  /** @deprecated Use `iconPlacement` instead. */
  iconPosition?: 'start' | 'end';
  iconPlacement?: ButtonIconPlacement;
  /** Insert a space between two Chinese characters (default true). */
  autoInsertSpace?: boolean;
  autoFocus?: boolean;
  htmlType?: 'button' | 'submit' | 'reset';
  href?: string;
  target?: string;
  rel?: string;
  tabIndex?: number;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  title?: string;
  id?: string;
  name?: string;
  value?: string;
  onClick?: (event: MouseEvent) => void;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Button', styleFn as (token: StyleToken) => any, {
  prefixName: 'btn',
  componentClsName: 'btn',
  prepareComponentToken,
});

const TYPE_MAP: Record<ButtonType, [ButtonColor, ButtonVariant]> = {
  default: ['default', 'outlined'],
  primary: ['primary', 'solid'],
  dashed: ['default', 'dashed'],
  text: ['default', 'text'],
  link: ['link', 'link'],
};

const rxTwoCNChar = /^[\u4E00-\u9FA5]{2}$/;

function isTwoCNChar(value: string): boolean {
  return rxTwoCNChar.test(value);
}

function isUnBorderedButtonVariant(variant: ButtonVariant): boolean {
  return variant === 'text' || variant === 'link';
}

function isRenderableChild(value: unknown): boolean {
  return value !== null && value !== undefined && value !== false && value !== '' && value !== true;
}

interface ParsedLoading {
  requested: boolean;
  delay: number;
}

function parseLoading(loading: ButtonProps['loading']): ParsedLoading {
  if (loading && typeof loading === 'object') {
    return {
      requested: true,
      delay: typeof loading.delay === 'number' ? loading.delay : 0,
    };
  }
  return { requested: !!loading, delay: 0 };
}

export function Button(props: ButtonProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  // Register the shared Wave stylesheet in the same cache/theme as Button.
  const waveStyle = useWaveStyle();

  const resolved = createMemo<{ color: ButtonColor; variant: ButtonVariant }>(() => {
    const mergedType: ButtonType = props.type ?? 'default';
    if (props.color && props.variant) return { color: props.color, variant: props.variant };
    if (props.type !== undefined || props.danger) {
      const pair = TYPE_MAP[mergedType] ?? TYPE_MAP.default;
      if (props.danger) return { color: 'danger', variant: pair[1] };
      return { color: pair[0], variant: pair[1] };
    }
    if (props.variant === 'solid') return { color: 'primary', variant: 'solid' };
    return { color: 'default', variant: props.variant ?? 'outlined' };
  });

  const merged = createMemo(() => {
    const { color, variant } = resolved();
    if (props.ghost && variant === 'solid') return { color, variant: 'outlined' as ButtonVariant };
    return { color, variant };
  });

  const loadingConfig = createMemo(() => parseLoading(props.loading));
  const [innerLoading, setInnerLoading] = createSignal<boolean>(() => {
    const cfg = parseLoading(props.loading);
    return cfg.requested && cfg.delay <= 0;
  });

  let loadingTimer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    () => loadingConfig(),
    (cfg) => {
      if (loadingTimer !== undefined) {
        clearTimeout(loadingTimer);
        loadingTimer = undefined;
      }
      if (!cfg.requested) {
        setInnerLoading(false);
        return;
      }
      if (cfg.delay > 0) {
        loadingTimer = setTimeout(() => {
          loadingTimer = undefined;
          setInnerLoading(true);
        }, cfg.delay);
      } else {
        setInnerLoading(true);
      }
      return () => {
        if (loadingTimer !== undefined) {
          clearTimeout(loadingTimer);
          loadingTimer = undefined;
        }
      };
    },
  );

  const size = () => props.size ?? config.componentSize ?? 'middle';
  const disabled = () => !!props.disabled;
  const iconPlacement = (): ButtonIconPlacement => props.iconPlacement ?? props.iconPosition ?? 'start';
  const mergedInsertSpace = () => props.autoInsertSpace ?? true;

  const resolvedChildren = children(() => props.children);
  const childItems = createMemo(() => resolvedChildren.toArray().filter(isRenderableChild));
  const hasChildren = () => childItems().length > 0;
  const hasIcon = () => !!props.icon || innerLoading();
  const isIconOnly = () => !hasChildren() && hasIcon();
  const needInserted = () =>
    childItems().length === 1 && !props.icon && !isUnBorderedButtonVariant(merged().variant);

  const contentItems = createMemo<JSX.Element[]>(() => {
    const items = childItems();
    const mergedItems: Array<string | number | JSX.Element> = [];
    for (const item of items) {
      const isPure = typeof item === 'string' || typeof item === 'number';
      const last = mergedItems[mergedItems.length - 1];
      if (isPure && (typeof last === 'string' || typeof last === 'number')) {
        mergedItems[mergedItems.length - 1] = `${last}${item}`;
      } else {
        mergedItems.push(item as string | number | JSX.Element);
      }
    }
    const insert = needInserted() && mergedInsertSpace();
    return mergedItems.map((item) => {
      if (typeof item === 'string') {
        const display = insert && isTwoCNChar(item) ? item.split('').join(' ') : item;
        return <span>{display}</span>;
      }
      // Numbers are rendered as raw text nodes in antd (only strings get a span).
      if (typeof item === 'number') return item;
      return item;
    });
  });

  const colorClass = () => (merged().color === 'danger' ? 'dangerous' : merged().color);
  const isLink = () => props.href !== undefined;
  const isDisabledLink = () => isLink() && disabled();

  const classes = () => {
    // Reading the Wave hash keeps its CSS-in-JS style registered (SSR + updates).
    waveStyle.hashId();
    const shape = props.shape ?? 'default';
    return [
      hashId(),
      prefixCls(),
      `${prefixCls()}-${props.type ?? 'default'}`,
      props.danger && `${prefixCls()}-dangerous`,
      `${prefixCls()}-color-${colorClass()}`,
      `${prefixCls()}-variant-${merged().variant}`,
      shape !== 'default' && shape !== 'square' && `${prefixCls()}-${shape}`,
      size() === 'large' && `${prefixCls()}-lg`,
      size() === 'small' && `${prefixCls()}-sm`,
      isIconOnly() && `${prefixCls()}-icon-only`,
      props.block && `${prefixCls()}-block`,
      props.ghost &&
        !isUnBorderedButtonVariant(merged().variant) &&
        `${prefixCls()}-background-ghost`,
      innerLoading() && `${prefixCls()}-loading`,
      iconPlacement() === 'end' && `${prefixCls()}-icon-end`,
      config.direction === 'rtl' && `${prefixCls()}-rtl`,
      isDisabledLink() && `${prefixCls()}-disabled`,
      props.class,
    ];
  };

  let buttonEl: HTMLElement | undefined;
  const handleRef = (el: HTMLElement) => {
    buttonEl = el;
    props.ref?.(el);
  };

  onSettled(() => {
    if (props.autoFocus) buttonEl?.focus?.();
  });

  const waveTriggerType = (): WaveTriggerType => config.wave?.triggerType ?? 'click';

  const triggerWave = (event: Event) => {
    // antd renders anchors before wrapping with Wave, so link buttons have no ripples.
    if (isLink()) return;
    if (disabled() || innerLoading()) return;
    if (isUnBorderedButtonVariant(merged().variant)) return;
    const waveConfig = config.wave;
    if (waveConfig?.disabled) return;
    const target = buttonEl ?? (event.currentTarget as HTMLElement | null);
    if (!target) return;
    if (
      target.hasAttribute?.('disabled') ||
      target.getAttribute?.('aria-disabled') === 'true' ||
      target.classList?.contains(`${prefixCls()}-disabled`)
    ) {
      return;
    }
    const hash = waveStyle.hashId();
    const info: WaveEffectInfo = {
      className: cx(waveStyle.prefixCls(), hash),
      hashId: hash,
      token: config.token,
      component: 'Button',
      event,
      rootPrefixCls: config.prefixCls,
    };
    (waveConfig?.showEffect ?? showWaveEffect)(target, info);
  };

  const handleWaveEvent = (type: WaveTriggerType, event: Event) => {
    if (waveTriggerType() === type) triggerWave(event);
  };

  const handleClick = (event: MouseEvent) => {
    if (disabled() || innerLoading()) {
      event.preventDefault();
      return;
    }
    if (waveTriggerType() === 'click') triggerWave(event);
    props.onClick?.(event);
  };

  const renderIcon = () => {
    if (innerLoading()) {
      const loadingProp = props.loading;
      const customLoadingIcon =
        loadingProp && typeof loadingProp === 'object' ? loadingProp.icon : undefined;
      if (customLoadingIcon) {
        return <span class={`${prefixCls()}-icon`}>{customLoadingIcon}</span>;
      }
      return (
        <span class={[`${prefixCls()}-icon`, `${prefixCls()}-loading-icon`]}>
          <LoadingOutlined spin />
        </span>
      );
    }
    if (props.icon) {
      return <span class={`${prefixCls()}-icon`}>{props.icon}</span>;
    }
    return null;
  };

  return (
    <Dynamic
      component={isLink() ? 'a' : 'button'}
      ref={handleRef}
      class={classes()}
      style={props.style}
      id={props.id}
      title={props.title}
      href={isLink() ? (disabled() ? undefined : props.href) : undefined}
      target={isLink() ? props.target : undefined}
      rel={isLink() ? props.rel : undefined}
      type={isLink() ? undefined : (props.htmlType ?? 'button')}
      name={isLink() ? undefined : props.name}
      value={isLink() ? undefined : props.value}
      disabled={isLink() ? undefined : disabled()}
      tabindex={isLink() ? (disabled() ? -1 : (props.tabIndex ?? 0)) : props.tabIndex}
      aria-disabled={isLink() ? (disabled() ? 'true' : 'false') : undefined}
      onClick={handleClick}
      onMouseDown={(event: MouseEvent) => handleWaveEvent('mousedown', event)}
      onMouseUp={(event: MouseEvent) => handleWaveEvent('mouseup', event)}
      onPointerDown={(event: PointerEvent) => handleWaveEvent('pointerdown', event)}
      onPointerUp={(event: PointerEvent) => handleWaveEvent('pointerup', event)}
    >
      <Show when={hasIcon()}>{renderIcon()}</Show>
      <Show when={hasChildren()}>
        <For each={contentItems()}>{(item) => item}</For>
      </Show>
    </Dynamic>
  );
}

export default Button;
