import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  WarningFilled,
} from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';
import { NoFound, ServerError, Unauthorized } from './illustrations';

export type ExceptionStatusType = 403 | 404 | 500 | '403' | '404' | '500';
export type ResultStatusType = ExceptionStatusType | 'success' | 'error' | 'info' | 'warning';

export interface ResultClassNames {
  root?: string;
  icon?: string;
  title?: string;
  subTitle?: string;
  body?: string;
  extra?: string;
}
export interface ResultStyles {
  root?: JSX.CSSProperties | string;
  icon?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  subTitle?: JSX.CSSProperties | string;
  body?: JSX.CSSProperties | string;
  extra?: JSX.CSSProperties | string;
}
export type ResultSemanticValue<T> = T | ((info: { props: ResultProps }) => T);

export interface ResultProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: ResultSemanticValue<ResultClassNames>;
  styles?: ResultSemanticValue<ResultStyles>;
  icon?: JSX.Element | null | false;
  status?: ResultStatusType;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  extra?: JSX.Element;
  children?: JSX.Element;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  [key: string]: any;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Result', styleFn as (token: StyleToken) => any, {
  prefixName: 'result',
  prepareComponentToken,
});

export const IconMap = {
  success: CheckCircleFilled,
  error: CloseCircleFilled,
  info: ExclamationCircleFilled,
  warning: WarningFilled,
};

export const ExceptionMap = {
  '404': NoFound,
  '500': ServerError,
  '403': Unauthorized,
};

const ExceptionStatus = Object.keys(ExceptionMap);

function isRenderable(value: unknown): boolean {
  return value !== undefined && value !== null && value !== false && value !== true && value !== '';
}

export function Result(props: ResultProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const resolveSemantic = <T,>(value: ResultSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: ResultProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const status = () => props.status ?? 'info';
  const isException = () => ExceptionStatus.includes(`${status()}`);

  const renderIcon = () => {
    if (isException()) {
      const SVGComponent = ExceptionMap[`${status()}` as keyof typeof ExceptionMap];
      return <SVGComponent />;
    }
    if (props.icon === null || props.icon === false) return null;
    if (isRenderable(props.icon)) return props.icon;
    const IconComponent = IconMap[status() as keyof typeof IconMap];
    return IconComponent ? <IconComponent /> : null;
  };

  return (
    <div
      ref={props.ref}
      id={props.id}
      class={[
        prefixCls(),
        hashId(),
        `${prefixCls()}-${status()}`,
        config.direction === 'rtl' && `${prefixCls()}-rtl`,
        props.class,
        props.rootClassName,
        cn().root,
      ]}
      style={mergeStyles(sty().root, props.style)}
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
    >
      <div
        class={[
          `${prefixCls()}-icon`,
          isException() && `${prefixCls()}-image`,
          cn().icon,
        ]}
        style={sty().icon}
      >
        {renderIcon()}
      </div>
      <Show when={isRenderable(props.title)}>
        <div class={[`${prefixCls()}-title`, cn().title]} style={sty().title}>
          {props.title}
        </div>
      </Show>
      <Show when={isRenderable(props.subTitle)}>
        <div class={[`${prefixCls()}-subtitle`, cn().subTitle]} style={sty().subTitle}>
          {props.subTitle}
        </div>
      </Show>
      <Show when={isRenderable(props.extra)}>
        <div class={[`${prefixCls()}-extra`, cn().extra]} style={sty().extra}>
          {props.extra}
        </div>
      </Show>
      <Show when={isRenderable(props.children)}>
        <div class={[`${prefixCls()}-body`, cn().body]} style={sty().body}>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

Result.PRESENTED_IMAGE_403 = Unauthorized;
Result.PRESENTED_IMAGE_404 = NoFound;
Result.PRESENTED_IMAGE_500 = ServerError;

export default Result;
