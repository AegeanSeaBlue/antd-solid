import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  Show,
  type Accessor,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';

export type SpinSize = 'small' | 'medium' | 'default' | 'large';
export type SpinPercent = number | 'auto';

export interface SpinClassNames {
  root?: string;
  container?: string;
  section?: string;
  indicator?: string;
  description?: string;
  /** @deprecated Use `description` instead. */
  tip?: string;
  /** @deprecated Use `root` instead. */
  mask?: string;
}
export interface SpinStyles {
  root?: JSX.CSSProperties | string;
  container?: JSX.CSSProperties | string;
  section?: JSX.CSSProperties | string;
  indicator?: JSX.CSSProperties | string;
  description?: JSX.CSSProperties | string;
  /** @deprecated Use `description` instead. */
  tip?: JSX.CSSProperties | string;
  /** @deprecated Use `root` instead. */
  mask?: JSX.CSSProperties | string;
}
export type SpinSemanticValue<T> = T | ((info: { props: SpinProps }) => T);

export interface SpinProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: SpinSemanticValue<SpinClassNames>;
  styles?: SpinSemanticValue<SpinStyles>;
  spinning?: boolean;
  delay?: number;
  size?: SpinSize | number;
  tip?: JSX.Element;
  description?: JSX.Element;
  /** @deprecated Use `classNames.root` instead. */
  wrapperClassName?: string;
  indicator?: JSX.Element;
  fullscreen?: boolean;
  percent?: SpinPercent;
  children?: JSX.Element;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Spin', styleFn as (token: StyleToken) => any, {
  prefixName: 'spin',
  prepareComponentToken,
});

const AUTO_INTERVAL = 200;
const STEP_BUCKETS: Array<[number, number]> = [
  [30, 0.05],
  [70, 0.03],
  [96, 0.01],
];

function usePercent(spinning: Accessor<boolean>, percent: Accessor<SpinPercent | undefined>) {
  const [mockPercent, setMockPercent] = createSignal(0);
  createEffect(
    () => [spinning(), percent()] as const,
    () => {
      if (percent() === 'auto' && spinning()) {
        setMockPercent(0);
        const timer = setInterval(() => {
          setMockPercent((prev) => {
            const restPTG = 100 - prev;
            for (let i = 0; i < STEP_BUCKETS.length; i += 1) {
              const [limit, stepPtg] = STEP_BUCKETS[i];
              if (prev <= limit) {
                return prev + restPTG * stepPtg;
              }
            }
            return prev;
          });
        }, AUTO_INTERVAL);
        onCleanup(() => clearInterval(timer));
      }
    },
  );
  return () => (percent() === 'auto' ? mockPercent() : ((percent() as number | undefined) ?? 0));
}

function SpinProgress(props: { percent: number; prefixCls: string }) {
  const viewSize = 100;
  const borderWidth = viewSize / 5;
  const radius = viewSize / 2 - borderWidth / 2;
  const circumference = radius * 2 * Math.PI;
  const position = 50;
  const dotClassName = () => `${props.prefixCls}-dot`;
  const holderClassName = () => `${dotClassName()}-holder`;
  const hideClassName = () => `${holderClassName()}-hidden`;
  const [rendered, setRendered] = createSignal(false);

  createEffect(
    () => props.percent,
    (percent) => {
      if (percent !== 0) setRendered(true);
    },
  );

  const safePtg = () => Math.max(Math.min(props.percent, 100), 0);
  const circleStyle = () => ({
    'stroke-dashoffset': circumference / 4,
    'stroke-dasharray': `${(circumference * safePtg()) / 100} ${(circumference * (100 - safePtg())) / 100}`,
  });

  const CustomCircle = (cProps: { style?: JSX.CSSProperties; bg?: boolean }) => (
    <circle
      class={[
        `${dotClassName()}-circle`,
        cProps.bg && `${dotClassName()}-circle-bg`,
      ]}
      r={radius}
      cx={position}
      cy={position}
      stroke-width={borderWidth}
      style={cProps.style}
    />
  );

  return (
    <Show when={rendered()}>
      <span
        class={[
          holderClassName(),
          `${dotClassName()}-progress`,
          safePtg() <= 0 && hideClassName(),
        ]}
      >
        <svg
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={safePtg()}
        >
          <CustomCircle bg />
          <CustomCircle style={circleStyle()} />
        </svg>
      </span>
    </Show>
  );
}

function Looper(props: {
  prefixCls: string;
  percent: number;
  class?: string;
  style?: JSX.CSSProperties | string;
}) {
  const dotClassName = () => `${props.prefixCls}-dot`;
  const holderClassName = () => `${dotClassName()}-holder`;
  const hideClassName = () => `${holderClassName()}-hidden`;
  return (
    <>
      <span
        class={[
          holderClassName(),
          props.class,
          props.percent > 0 && hideClassName(),
        ]}
        style={props.style as any}
      >
        <span class={[dotClassName(), `${props.prefixCls}-dot-spin`]}>
          <i class={`${props.prefixCls}-dot-item`} />
          <i class={`${props.prefixCls}-dot-item`} />
          <i class={`${props.prefixCls}-dot-item`} />
          <i class={`${props.prefixCls}-dot-item`} />
        </span>
      </span>
      <SpinProgress prefixCls={props.prefixCls} percent={props.percent} />
    </>
  );
}

function SpinImpl(props: SpinProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const resolveSemantic = <T,>(value: SpinSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: SpinProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const customSpinning = () => props.spinning ?? true;
  const delay = () => props.delay ?? 0;
  const shouldDelay = (spinning: boolean, delayValue: number) =>
    !!spinning && !!delayValue && !Number.isNaN(Number(delayValue));

  const [spinning, setSpinning] = createSignal(
    customSpinning() && !shouldDelay(customSpinning(), delay()),
  );

  createEffect(
    () => [customSpinning(), delay()] as const,
    ([custom, delayValue]) => {
      if (custom) {
        const timer = setTimeout(() => {
          setSpinning(true);
        }, delayValue);
        onCleanup(() => clearTimeout(timer));
      } else {
        setSpinning(false);
      }
    },
  );

  const percentNumber = usePercent(spinning, () => props.percent);
  const mergedDescription = () => props.description ?? props.tip;
  const mergedSize = () =>
    props.size ?? (config.componentSize === 'small' ? 'small' : config.componentSize === 'large' ? 'large' : 'medium');
  const hasChildren = () => props.children !== undefined;
  const isNested = () => hasChildren() || !!props.fullscreen;

  const indicatorNode = () => (
    <>
      <Show
        when={props.indicator ?? defaultIndicator()}
        fallback={
          <Looper
            prefixCls={prefixCls()}
            percent={percentNumber()}
            class={cn().indicator}
            style={sty().indicator}
          />
        }
      >
        <span
          class={[`${prefixCls()}-dot`, cn().indicator]}
          style={sty().indicator}
        >
          {props.indicator ?? defaultIndicator()}
        </span>
      </Show>
      <Show when={mergedDescription() !== undefined && mergedDescription() !== null && mergedDescription() !== false}>
        <div
          class={[`${prefixCls()}-description`, cn().tip, cn().description]}
          style={mergeStyles(sty().tip, sty().description)}
        >
          {mergedDescription()}
        </div>
      </Show>
    </>
  );

  const rootClass = () => [
    prefixCls(),
    hashId(),
    mergedSize() === 'small' && `${prefixCls()}-sm`,
    mergedSize() === 'large' && `${prefixCls()}-lg`,
    spinning() && `${prefixCls()}-spinning`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    props.fullscreen && `${prefixCls()}-fullscreen`,
    props.rootClassName,
    cn().root,
    props.fullscreen && cn().mask,
    isNested() ? props.wrapperClassName : `${prefixCls()}-section`,
    isNested() ? false : cn().section,
    props.class,
  ];

  const rootStyle = () =>
    mergeStyles(
      sty().root,
      !isNested() ? sty().section : undefined,
      props.fullscreen ? sty().mask : undefined,
      props.style,
    );

  return (
    <div
      ref={props.ref}
      id={props.id}
      class={rootClass()}
      style={rootStyle()}
      aria-live="polite"
      aria-busy={spinning() ? 'true' : 'false'}
    >
      <Show when={spinning()}>
        <Show
          when={isNested()}
          fallback={indicatorNode()}
        >
          <div
            class={[`${prefixCls()}-section`, cn().section]}
            style={sty().section}
          >
            {indicatorNode()}
          </div>
        </Show>
      </Show>
      <Show when={hasChildren()}>
        <div
          class={[`${prefixCls()}-container`, cn().container]}
          style={sty().container}
        >
          {props.children}
        </div>
      </Show>
    </div>
  );
}

const [defaultIndicator, setDefaultIndicator] = createSignal<JSX.Element | undefined>(undefined);

export type SpinComponent = ((props: SpinProps) => JSX.Element) & {
  setDefaultIndicator: (indicator: JSX.Element) => void;
};

export const Spin = Object.assign(SpinImpl, {
  setDefaultIndicator,
}) as SpinComponent;

export default Spin;
