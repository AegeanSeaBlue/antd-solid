import {
  children as resolveChildren,
  createMemo,
  createSignal,
  Errored,
  For,
  onSettled,
  Show,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  CheckCircleFilled,
  CloseCircleFilled,
  CloseOutlined,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import { useLocale } from '../locale/useLocale';
import styleFn, { prepareComponentToken } from './style';

export type AlertType = 'success' | 'info' | 'warning' | 'error';
export type AlertVariant = 'outlined' | 'filled';

export interface AlertClosableConfig {
  closeIcon?: JSX.Element | boolean;
  onClose?: (event: MouseEvent) => void;
  afterClose?: () => void;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  'aria-controls'?: string;
  'aria-expanded'?: boolean | 'true' | 'false';
  [key: string]: any;
}

export interface AlertClassNames {
  root?: string;
  icon?: string;
  section?: string;
  title?: string;
  description?: string;
  actions?: string;
  close?: string;
}
export interface AlertStyles {
  root?: JSX.CSSProperties | string;
  icon?: JSX.CSSProperties | string;
  section?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  description?: JSX.CSSProperties | string;
  actions?: JSX.CSSProperties | string;
  close?: JSX.CSSProperties | string;
}
export type AlertSemanticValue<T> = T | ((info: { props: AlertProps }) => T);

export interface AlertProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: AlertSemanticValue<AlertClassNames>;
  styles?: AlertSemanticValue<AlertStyles>;
  type?: AlertType;
  variant?: AlertVariant;
  closable?: boolean | AlertClosableConfig;
  /** @deprecated Use `closable.closeIcon` instead. */
  closeText?: JSX.Element;
  /** @deprecated Use `closable.closeIcon` instead. */
  closeIcon?: JSX.Element | boolean;
  title?: JSX.Element;
  /** @deprecated Use `title` instead. */
  message?: JSX.Element;
  description?: JSX.Element;
  action?: JSX.Element;
  showIcon?: boolean;
  banner?: boolean;
  icon?: JSX.Element;
  role?: string;
  id?: string;
  /** @deprecated Use `closable.onClose` instead. */
  onClose?: (event: MouseEvent) => void;
  /** @deprecated Use `closable.afterClose` instead. */
  afterClose?: () => void;
  onMouseEnter?: (event: MouseEvent) => void;
  onMouseLeave?: (event: MouseEvent) => void;
  onClick?: (event: MouseEvent) => void;
  children?: JSX.Element;
  ref?: (el: HTMLElement) => void;
  [key: string]: any;
}

const useStyle = genStyleHooks('Alert', styleFn as (token: StyleToken) => any, {
  prefixName: 'alert',
  prepareComponentToken,
});

function isRenderable(value: unknown): boolean {
  return value !== undefined && value !== null && value !== false && value !== true && value !== '';
}

function parseMotionDuration(value: string | number | undefined): number {
  if (typeof value === 'number') return value;
  if (!value) return 300;
  const text = String(value).trim();
  if (text.endsWith('ms')) return parseFloat(text) || 0;
  if (text.endsWith('s')) return (parseFloat(text) || 0) * 1000;
  return parseFloat(text) || 300;
}

const ICON_MAP: Record<AlertType, () => JSX.Element> = {
  success: () => <CheckCircleFilled />,
  info: () => <InfoCircleFilled />,
  warning: () => <ExclamationCircleFilled />,
  error: () => <CloseCircleFilled />,
};

export function Alert(props: AlertProps) {
  const config = useConfig();
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);
  const locale = useLocale('Alert');

  const [closed, setClosed] = createSignal(false);
  const [active, setActive] = createSignal(false);
  const [removed, setRemoved] = createSignal(false);
  const [maxHeight, setMaxHeight] = createSignal<number | undefined>(undefined);

  let alertEl: HTMLElement | undefined;
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  onSettled(() => () => {
    timers.forEach((timer) => clearTimeout(timer));
  });

  const resolveSemantic = <T,>(value: AlertSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: AlertProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const type = createMemo<AlertType>(() => {
    if (props.type !== undefined) return props.type;
    return props.banner ? 'warning' : 'info';
  });

  const variant = () => props.variant ?? 'outlined';

  const closableConfig = createMemo<AlertClosableConfig>(() =>
    isPlainObject(props.closable) ? (props.closable as AlertClosableConfig) : {},
  );

  const isClosable = createMemo(() => {
    if (isPlainObject(props.closable)) return true;
    if (props.closeText) return true;
    if (typeof props.closable === 'boolean') return props.closable;
    if (props.closeIcon !== false && props.closeIcon !== undefined && props.closeIcon !== null) {
      return true;
    }
    return false;
  });

  const mergedCloseIcon = createMemo<JSX.Element | boolean | undefined>(() => {
    const cfg = closableConfig();
    if (cfg.closeIcon !== undefined) return cfg.closeIcon;
    if (props.closeText) return props.closeText;
    if (props.closeIcon !== undefined) return props.closeIcon;
    return undefined;
  });

  const showIcon = () => (props.banner && props.showIcon === undefined ? true : !!props.showIcon);
  const mergedTitle = createMemo(() => props.title ?? props.message);
  const hasDescription = () => isRenderable(props.description);
  const hasTitle = () => isRenderable(mergedTitle());

  const ariaLabel = createMemo(() => {
    const cfg = closableConfig();
    if (cfg['aria-label'] !== undefined) return cfg['aria-label'];
    const isDefaultIcon = mergedCloseIcon() === undefined || mergedCloseIcon() === true;
    if (isDefaultIcon) return locale().close ?? 'Close';
    return undefined;
  });

  const handleClose = (event: MouseEvent) => {
    if (closableConfig().disabled) return;
    setClosed(true);
    const height = alertEl?.offsetHeight ?? 0;
    setMaxHeight(height);
    closableConfig().onClose?.(event);
    props.onClose?.(event);
    const duration = parseMotionDuration(token().motionDurationSlow);
    timers.push(
      setTimeout(() => {
        setActive(true);
      }, 0),
    );
    timers.push(
      setTimeout(() => {
        setRemoved(true);
        closableConfig().afterClose?.();
        props.afterClose?.();
      }, duration + 30),
    );
  };

  const rootClass = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-${type()}`,
    `${prefixCls()}-${variant()}`,
    hasDescription() && `${prefixCls()}-with-description`,
    !showIcon() && `${prefixCls()}-no-icon`,
    props.banner && `${prefixCls()}-banner`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    closed() && `${prefixCls()}-motion-leave`,
    closed() && active() && `${prefixCls()}-motion-leave-active`,
    props.class,
    props.rootClassName,
    cn().root,
  ];

  const rootStyle = () =>
    mergeStyles(
      sty().root,
      closed() ? { 'max-height': active() ? '0px' : `${maxHeight() ?? 0}px` } : undefined,
      props.style,
    );

  return (
    <Show when={!removed()}>
      <div
        ref={(el) => {
          alertEl = el;
          props.ref?.(el);
        }}
        id={props.id}
        data-show={!closed() ? 'true' : 'false'}
        class={rootClass()}
        style={rootStyle()}
        onMouseEnter={(e) => props.onMouseEnter?.(e)}
        onMouseLeave={(e) => props.onMouseLeave?.(e)}
        onClick={(e) => props.onClick?.(e)}
        role={(props.role ?? 'alert') as any}
      >
        <Show when={showIcon()}>
          <span
            class={[`${prefixCls()}-icon`, cn().icon]}
            style={sty().icon}
          >
            {props.icon ?? ICON_MAP[type()]()}
          </span>
        </Show>
        <div
          class={[`${prefixCls()}-section`, cn().section]}
          style={sty().section}
        >
          <Show when={hasTitle()}>
            <div
              class={[`${prefixCls()}-title`, cn().title]}
              style={sty().title}
            >
              {mergedTitle()}
            </div>
          </Show>
          <Show when={hasDescription()}>
            <div
              class={[`${prefixCls()}-description`, cn().description]}
              style={sty().description}
            >
              {props.description}
            </div>
          </Show>
        </div>
        <Show when={isRenderable(props.action)}>
          <div
            class={[`${prefixCls()}-actions`, cn().actions]}
            style={sty().actions}
          >
            {props.action}
          </div>
        </Show>
        <Show when={isClosable()}>
          <button
            type="button"
            disabled={closableConfig().disabled}
            onClick={handleClose}
            class={[`${prefixCls()}-close-icon`, cn().close]}
            style={sty().close}
            aria-label={ariaLabel()}
            aria-describedby={closableConfig()['aria-describedby']}
            aria-labelledby={closableConfig()['aria-labelledby']}
            aria-controls={closableConfig()['aria-controls']}
            {...({ 'aria-expanded': closableConfig()['aria-expanded'] } as any)}
          >
            <Show
              when={
                mergedCloseIcon() === undefined || mergedCloseIcon() === true
                  ? undefined
                  : (mergedCloseIcon() as any)
              }
              fallback={<CloseOutlined />}
            >
              {(icon) => icon()}
            </Show>
          </button>
        </Show>
      </div>
    </Show>
  );
}

export interface AlertErrorBoundaryProps {
  title?: JSX.Element;
  /** @deprecated Use `title` instead. */
  message?: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  id?: string;
}

export function AlertErrorBoundary(props: AlertErrorBoundaryProps) {
  return (
    <Errored
      fallback={(error, reset) => {
        const err = error();
        const title = props.title ?? props.message ?? (err instanceof Error ? err.message : String(err));
        const description = props.description ?? (err instanceof Error ? err.stack : undefined);
        return (
          <Alert
            id={props.id}
            type="error"
            title={title}
            description={
              description ? (
                <pre style={{ 'font-size': '0.9em', 'overflow-x': 'auto' }}>{description}</pre>
              ) : undefined
            }
          />
        );
      }}
    >
      {props.children}
    </Errored>
  );
}

Alert.ErrorBoundary = AlertErrorBoundary;

export default Alert;
