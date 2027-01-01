import { createMemo, createUniqueId, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { FastColor } from '@ant-design/fast-color';
import { presetPrimaryColors } from '@ant-design/colors';
import {
  CheckCircleFilled,
  CheckOutlined,
  CloseCircleFilled,
  CloseOutlined,
} from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPlainObject, isString } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';
import { getPercentage, getSize, getStrokeColor, getSuccessPercent, validProgress } from './utils';

export const ProgressTypes = ['line', 'circle', 'dashboard'] as const;
export type ProgressType = (typeof ProgressTypes)[number];
export const ProgressStatuses = ['normal', 'exception', 'active', 'success'] as const;
export type ProgressStatus = (typeof ProgressStatuses)[number];
export type ProgressSize = 'small' | 'medium' | 'default';
export type ProgressGradient =
  | { from?: string; to?: string; direction?: string }
  | Record<string, string>;
export interface PercentPositionType {
  align?: 'start' | 'center' | 'end';
  type?: 'inner' | 'outer';
}
export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}
export type GapPlacement = 'top' | 'bottom' | 'start' | 'end';
export type GapPosition = 'top' | 'bottom' | 'left' | 'right';

export interface ProgressClassNames {
  root?: string;
  body?: string;
  rail?: string;
  track?: string;
  indicator?: string;
}
export interface ProgressStyles {
  root?: JSX.CSSProperties | string;
  body?: JSX.CSSProperties | string;
  rail?: JSX.CSSProperties | string;
  track?: JSX.CSSProperties | string;
  indicator?: JSX.CSSProperties | string;
}
export type ProgressSemanticValue<T> = T | ((info: { props: ProgressProps }) => T);

export interface ProgressProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: ProgressSemanticValue<ProgressClassNames>;
  styles?: ProgressSemanticValue<ProgressStyles>;
  type?: ProgressType;
  percent?: number;
  format?: (percent?: number, successPercent?: number) => JSX.Element;
  status?: ProgressStatus;
  showInfo?: boolean;
  /** @deprecated Use `size` instead. */
  width?: number;
  size?: number | [number | string, number] | ProgressSize | { width?: number; height?: number };
  strokeWidth?: number;
  strokeLinecap?: 'butt' | 'square' | 'round';
  strokeColor?: string | string[] | ProgressGradient;
  /** @deprecated Use `railColor` instead. */
  trailColor?: string;
  railColor?: string;
  success?: SuccessProps;
  gapDegree?: number;
  gapPlacement?: GapPlacement;
  /** @deprecated Use `gapPlacement` instead. */
  gapPosition?: GapPosition;
  steps?: number | { count: number; gap: number };
  percentPosition?: PercentPositionType;
  rounding?: (step: number) => number;
  children?: JSX.Element;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  ref?: (el: HTMLElement) => void;
  [key: string]: any;
}

const useStyle = genStyleHooks('Progress', styleFn as (token: StyleToken) => any, {
  prefixName: 'progress',
  prepareComponentToken,
});

const VIEW_BOX_SIZE = 100;
const CIRCLE_MIN_STROKE_WIDTH = 3;

function sortGradient(gradients: Record<string, string>): string {
  const arr: Array<{ key: number; value: string }> = [];
  Object.keys(gradients).forEach((key) => {
    const formattedKey = Number.parseFloat(key.replace(/%/g, ''));
    if (!Number.isNaN(formattedKey)) {
      arr.push({ key: formattedKey, value: gradients[key] });
    }
  });
  arr.sort((a, b) => a.key - b.key);
  return arr.map(({ key, value }) => `${value} ${key}%`).join(', ');
}

function handleGradient(strokeColor: Record<string, string>, rtl: boolean) {
  const {
    from = presetPrimaryColors.blue,
    to = presetPrimaryColors.blue,
    direction = rtl ? 'to left' : 'to right',
    ...rest
  } = strokeColor;
  let background: string;
  if (Object.keys(rest).length !== 0) {
    background = `linear-gradient(${direction}, ${sortGradient(rest)})`;
  } else {
    background = `linear-gradient(${direction}, ${from}, ${to})`;
  }
  return {
    background,
    '--progress-line-stroke-color': background,
  };
}

function getCircleStyle(
  perimeter: number,
  perimeterWithoutGap: number,
  offset: number,
  percent: number,
  rotateDeg: number,
  gapDegree: number,
  gapPosition: string | undefined,
  strokeColor: any,
  strokeLinecap: string,
  strokeWidth: number,
  stepSpace = 0,
): Record<string, any> {
  const offsetDeg = (offset / 100) * 360 * ((360 - gapDegree) / 360);
  const positionDeg =
    gapDegree === 0
      ? 0
      : ({ bottom: 0, top: 180, left: 90, right: -90 } as Record<string, number>)[
          gapPosition ?? 'top'
        ];
  let strokeDashoffset = ((100 - percent) / 100) * perimeterWithoutGap;
  if (strokeLinecap === 'round' && percent !== 100) {
    strokeDashoffset += strokeWidth / 2;
    if (strokeDashoffset >= perimeterWithoutGap) {
      strokeDashoffset = perimeterWithoutGap - 0.01;
    }
  }
  const halfSize = VIEW_BOX_SIZE / 2;
  return {
    stroke: typeof strokeColor === 'string' ? strokeColor : undefined,
    'stroke-dasharray': `${perimeterWithoutGap}px ${perimeter}`,
    'stroke-dashoffset': strokeDashoffset + stepSpace,
    transform: `rotate(${rotateDeg + offsetDeg + positionDeg}deg)`,
    'transform-origin': `${halfSize}px ${halfSize}px`,
    transition:
      'stroke-dashoffset .3s ease 0s, stroke-dasharray .3s ease 0s, stroke .3s, stroke-width .06s ease .3s, opacity .3s ease 0s',
    'fill-opacity': 0,
  };
}

function getPtgColors(color: Record<string, string>, scale: number): string[] {
  return Object.keys(color).map((key) => {
    const parsedKey = Number.parseFloat(key);
    const ptgKey = `${Math.floor(parsedKey * scale)}%`;
    return `${color[key]} ${ptgKey}`;
  });
}

function PtgCircle(props: {
  prefixCls: string;
  gradientId: string;
  radius: number;
  ptg: number;
  strokeLinecap: any;
  strokeWidth: number;
  color: any;
  style: Record<string, any>;
  classNames?: ProgressClassNames;
  styles?: ProgressStyles;
}) {
  const isGradient = () => props.color && typeof props.color === 'object';
  const halfSize = VIEW_BOX_SIZE / 2;
  const maskId = () => `${props.gradientId}-conic`;
  const circle = () => (
    <circle
      class={[`${props.prefixCls}-circle-path`, props.classNames?.track]}
      r={props.radius}
      cx={halfSize}
      cy={halfSize}
      stroke={isGradient() ? '#FFF' : undefined}
      stroke-linecap={props.strokeLinecap as any}
      stroke-width={props.strokeWidth}
      opacity={props.ptg === 0 ? 0 : 1}
      style={mergeStyles(props.style, props.styles?.track)}
    />
  );

  return (
    <Show when={isGradient()} fallback={circle()}>
      <mask id={maskId()}>{circle()}</mask>
      <foreignObject x={0} y={0} width={VIEW_BOX_SIZE} height={VIEW_BOX_SIZE} {...({ mask: `url(#${maskId()})` } as any)}>
        <div style={{ width: '100%', height: '100%', background: linearColorBg() }}>
          <div style={{ width: '100%', height: '100%', background: conicColorBg() }} />
        </div>
      </foreignObject>
    </Show>
  );

  function conicColorBg() {
    const color = props.color;
    const gapDegree = 0;
    const fromDeg = gapDegree ? `${180 + gapDegree / 2}deg` : '0deg';
    const conicColors = getPtgColors(color, (360 - gapDegree) / 360);
    return `conic-gradient(from ${fromDeg}, ${conicColors.join(', ')})`;
  }
  function linearColorBg() {
    const color = props.color;
    const linearColors = getPtgColors(color, 1);
    return `linear-gradient(to top, ${linearColors.join(', ')})`;
  }
}

function Line(props: {
  prefixCls: string;
  classNames?: ProgressClassNames;
  styles?: ProgressStyles;
  direction?: string;
  percent?: number;
  size?: ProgressProps['size'];
  strokeWidth?: number;
  strokeColor?: any;
  strokeLinecap?: 'butt' | 'square' | 'round';
  children?: JSX.Element;
  railColor?: string;
  trailColor?: string;
  percentPosition?: PercentPositionType;
  success?: SuccessProps;
}) {
  const align = () => props.percentPosition?.align ?? 'end';
  const infoPosition = () => props.percentPosition?.type ?? 'outer';
  const mergedRailColor = () => props.railColor ?? props.trailColor;
  const borderRadius = () => (props.strokeLinecap === 'square' || props.strokeLinecap === 'butt' ? 0 : undefined);
  const sizeInfo = () => {
    const mergedSize = props.size ?? [-1, props.strokeWidth || 8];
    return getSize(mergedSize, 'line', { strokeWidth: props.strokeWidth });
  };
  const width = () => sizeInfo()[0];
  const height = () => sizeInfo()[1];

  const backgroundProps = () => {
    const strokeColor = props.strokeColor;
    if (strokeColor && typeof strokeColor !== 'string') {
      return handleGradient(strokeColor, props.direction === 'rtl');
    }
    return {
      '--progress-line-stroke-color': strokeColor,
      background: strokeColor,
    };
  };

  const successPercent = () => getSuccessPercent({ success: props.success });

  return (
    <div
      class={[
        `${props.prefixCls}-body`,
        props.classNames?.body,
        align() === 'center' && infoPosition() === 'outer' && `${props.prefixCls}-body-layout-bottom`,
      ]}
      style={mergeStyles(
        {
          width: (isString(width()) || (width() as number) > 0
            ? isString(width())
              ? width()
              : `${width()}px`
            : '100%') as string,
        },
        props.styles?.body,
      )}
    >
      <div
        class={[`${props.prefixCls}-rail`, props.classNames?.rail]}
        style={mergeStyles(
          {
            'background-color': mergedRailColor() || undefined,
            'border-radius': borderRadius(),
            height: `${height()}px`,
          },
          props.styles?.rail,
        )}
      >
        <div
          class={[`${props.prefixCls}-track`, props.classNames?.track]}
          style={mergeStyles(
            {
              width: `${validProgress(props.percent)}%`,
              height: `${height()}px`,
              'border-radius': borderRadius(),
            },
            backgroundProps(),
            props.styles?.track,
          )}
        >
          <Show when={infoPosition() === 'inner'}>{props.children}</Show>
        </div>
        <Show when={successPercent() !== undefined}>
          <div
            class={[
              `${props.prefixCls}-track`,
              `${props.prefixCls}-track-success`,
              props.classNames?.track,
            ]}
            style={mergeStyles(
              {
                width: `${validProgress(successPercent())}%`,
                height: `${height()}px`,
                'border-radius': borderRadius(),
                'background-color': props.success?.strokeColor,
              },
              props.styles?.track,
            )}
          />
        </Show>
      </div>
      <Show when={infoPosition() === 'outer'}>{props.children}</Show>
    </div>
  );
}

function Steps(props: {
  prefixCls: string;
  classNames?: ProgressClassNames;
  styles?: ProgressStyles;
  size?: ProgressProps['size'];
  steps: number;
  rounding?: (step: number) => number;
  percent?: number;
  strokeWidth?: number;
  strokeColor?: string | string[];
  railColor?: string;
  trailColor?: string;
  children?: JSX.Element;
}) {
  const rounding = () => props.rounding ?? Math.round;
  const current = () => {
    const percent = props.percent ?? 0;
    const steps = props.steps;
    if (Number.isInteger(percent)) {
      return rounding()((steps * percent) / 100);
    }
    return rounding()(steps * (percent / 100));
  };
  const stepWidth = () => (props.size === 'small' ? 2 : 14);
  const mergedSize = () => props.size ?? [stepWidth(), props.strokeWidth ?? 8];
  const sizeInfo = () =>
    getSize(mergedSize(), 'step', { steps: props.steps, strokeWidth: props.strokeWidth });
  const width = () => sizeInfo()[0] as number;
  const height = () => sizeInfo()[1];
  const unitWidth = () => width() / props.steps;
  const mergedRailColor = () => props.railColor ?? props.trailColor;

  return (
    <div
      class={[`${props.prefixCls}-steps-body`, props.classNames?.body]}
      style={props.styles?.body}
    >
      <For each={Array.from({ length: props.steps }, (_, i) => i)}>
        {(i) => {
          const isActive = () => i <= current() - 1;
          const color = () =>
            Array.isArray(props.strokeColor) ? props.strokeColor[i] : props.strokeColor;
          return (
            <div
              class={[
                `${props.prefixCls}-steps-item`,
                isActive() && `${props.prefixCls}-steps-item-active`,
                props.classNames?.track,
              ]}
              style={mergeStyles(
                {
                  'background-color': isActive() ? color() : mergedRailColor(),
                  width: `${unitWidth()}px`,
                  height: `${height()}px`,
                },
                props.styles?.track,
              )}
            />
          );
        }}
      </For>
      {props.children}
    </div>
  );
}

function Circle(props: {
  prefixCls: string;
  classNames?: ProgressClassNames;
  styles?: ProgressStyles;
  railColor?: string;
  trailColor?: string;
  strokeLinecap?: 'butt' | 'square' | 'round';
  gapPosition?: GapPosition;
  gapPlacement?: GapPlacement;
  gapDegree?: number;
  type?: ProgressType;
  children?: JSX.Element;
  success?: SuccessProps;
  size?: ProgressProps['size'];
  steps?: number | { count: number; gap: number };
  strokeWidth?: number;
  percent?: number;
  strokeColor?: any;
  direction?: string;
  progressStatus?: ProgressStatus;
}) {
  const mergedId = createUniqueId();
  const gradientId = `${mergedId}-gradient`;
  const mergedRailColor = () => props.railColor ?? props.trailColor;
  const sizeInfo = () => getSize(props.size ?? 120, 'circle');
  const width = () => sizeInfo()[0] as number;
  const height = () => sizeInfo()[1];
  const strokeWidth = () => {
    if (props.strokeWidth === undefined) {
      return Math.max((CIRCLE_MIN_STROKE_WIDTH / width()) * 100, 6);
    }
    return props.strokeWidth;
  };
  const strokeLinecap = () => props.strokeLinecap ?? 'round';
  const realGapDegree = () => {
    if (props.gapDegree || props.gapDegree === 0) return props.gapDegree;
    if (props.type === 'dashboard') return 75;
    return 0;
  };
  const gapPos = () => {
    const mergedPlacement =
      (props.gapPlacement ?? props.gapPosition) || (props.type === 'dashboard' ? 'bottom' : undefined);
    const isRTL = props.direction === 'rtl';
    switch (mergedPlacement) {
      case 'start':
        return isRTL ? 'right' : 'left';
      case 'end':
        return isRTL ? 'left' : 'right';
      default:
        return mergedPlacement;
    }
  };

  const halfSize = VIEW_BOX_SIZE / 2;
  const radius = () => halfSize - strokeWidth() / 2;
  const perimeter = () => Math.PI * 2 * radius();
  const rotateDeg = () => (realGapDegree() > 0 ? 90 + realGapDegree() / 2 : -90);
  const perimeterWithoutGap = () => perimeter() * ((360 - realGapDegree()) / 360);

  const stepCount = () =>
    typeof props.steps === 'object' && props.steps ? props.steps.count : props.steps;
  const stepGap = () =>
    typeof props.steps === 'object' && props.steps ? props.steps.gap : 2;

  const percentArray = () => getPercentage({ percent: props.percent, success: props.success });
  const strokeColorArray = () => getStrokeColor({ success: props.success, strokeColor: props.strokeColor });
  const isGradient = () => isPlainObject(props.strokeColor);
  const mergedStrokeLinecap = () => (isGradient() ? 'butt' : strokeLinecap());

  const railStyle = () =>
    getCircleStyle(
      perimeter(),
      perimeterWithoutGap(),
      0,
      100,
      rotateDeg(),
      realGapDegree(),
      gapPos(),
      mergedRailColor(),
      mergedStrokeLinecap(),
      strokeWidth(),
    );

  const stackList = () => {
    const percents = props.steps ? [percentArray()[1]] : percentArray();
    const colors = props.steps ? [strokeColorArray()[1]] : strokeColorArray();
    let stackPtg = 0;
    return percents.map((ptg, index) => {
      const color = colors[index] || colors[colors.length - 1];
      const style = getCircleStyle(
        perimeter(),
        perimeterWithoutGap(),
        stackPtg,
        ptg,
        rotateDeg(),
        realGapDegree(),
        gapPos(),
        color,
        mergedStrokeLinecap(),
        strokeWidth(),
      );
      stackPtg += ptg;
      return { ptg, color, style, index };
    }).reverse();
  };

  const stepList = () => {
    const count = stepCount() as number;
    const current = Math.round(count * (percentArray()[0] / 100));
    const stepPtg = 100 / count;
    let stackPtg = 0;
    const list: Array<{ index: number; style: Record<string, any>; stroke?: string }> = [];
    for (let index = 0; index < count; index += 1) {
      const color = index <= current - 1 ? strokeColorArray()[0] : mergedRailColor();
      const stroke = color && typeof color === 'object' ? `url(#${gradientId})` : undefined;
      const style = getCircleStyle(
        perimeter(),
        perimeterWithoutGap(),
        stackPtg,
        stepPtg,
        rotateDeg(),
        realGapDegree(),
        gapPos(),
        color,
        'butt',
        strokeWidth(),
        stepGap(),
      );
      stackPtg += ((perimeterWithoutGap() - (style['stroke-dashoffset'] as number) + stepGap()) * 100) / perimeterWithoutGap();
      list.push({ index, style, stroke });
    }
    return list;
  };

  const smallCircle = () => width() <= 20;

  return (
    <div
      class={[`${props.prefixCls}-body`, isGradient() && `${props.prefixCls}-circle-gradient`, props.classNames?.body]}
      style={mergeStyles(
        {
          width: `${width()}px`,
          height: `${height()}px`,
          'font-size': `${width() * 0.15 + 6}px`,
        },
        props.styles?.body,
      )}
      title={smallCircle() && typeof props.children === 'string' ? props.children : undefined}
    >
      <svg
        class={[`${props.prefixCls}-circle`, props.classNames?.rail]}
        viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
        style={props.styles?.rail}
        role="presentation"
      >
        <Show when={!stepCount()}>
          <circle
            class={[`${props.prefixCls}-circle-rail`, props.classNames?.rail]}
            r={radius()}
            cx={halfSize}
            cy={halfSize}
            stroke={mergedRailColor()}
            stroke-linecap={mergedStrokeLinecap()}
            stroke-width={strokeWidth()}
            style={mergeStyles(railStyle(), props.styles?.rail)}
          />
        </Show>
        <Show
          when={stepCount()}
          fallback={
            <For each={stackList()}>
              {(item) => (
                <PtgCircle
                  prefixCls={props.prefixCls}
                  gradientId={gradientId}
                  radius={radius()}
                  ptg={item.ptg}
                  strokeLinecap={mergedStrokeLinecap()}
                  strokeWidth={strokeWidth()}
                  color={item.color}
                  style={item.style}
                  classNames={props.classNames}
                  styles={props.styles}
                />
              )}
            </For>
          }
        >
          <For each={stepList()}>
            {(item) => (
              <circle
                class={[`${props.prefixCls}-circle-path`, props.classNames?.track]}
                r={radius()}
                cx={halfSize}
                cy={halfSize}
                stroke={item.stroke}
                stroke-width={strokeWidth()}
                opacity={1}
                style={mergeStyles(item.style, props.styles?.track)}
              />
            )}
          </For>
        </Show>
      </svg>
      <Show when={!smallCircle()}>{props.children}</Show>
    </div>
  );
}

export function Progress(props: ProgressProps) {
  const config = useConfig();
  const { prefixCls, hashId, token } = useStyle(() => props.prefixCls);

  const resolveSemantic = <T,>(value: ProgressSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: ProgressProps }) => T)({ props }) : value) ?? ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const infoAlign = () => props.percentPosition?.align ?? 'end';
  const infoPosition = () => props.percentPosition?.type ?? 'outer';
  const type = () => props.type ?? 'line';
  const size = () => props.size ?? 'medium';
  const showInfo = () => props.showInfo ?? true;

  const strokeColorNotArray = () =>
    Array.isArray(props.strokeColor) ? props.strokeColor[0] : props.strokeColor;
  const strokeColorNotGradient = () =>
    typeof props.strokeColor === 'string' || Array.isArray(props.strokeColor)
      ? props.strokeColor
      : undefined;

  const strokeColorIsBright = createMemo(() => {
    const sc = strokeColorNotArray();
    if (sc) {
      const color = typeof sc === 'string' ? sc : Object.values(sc)[0];
      try {
        return new FastColor(color).isLight();
      } catch {
        return false;
      }
    }
    return false;
  });

  const percentNumber = createMemo(() => {
    const successPercent = getSuccessPercent(props);
    return Number.parseInt(
      successPercent !== undefined
        ? (successPercent ?? 0).toString()
        : (props.percent ?? 0).toString(),
      10,
    );
  });

  const progressStatus = createMemo<ProgressStatus>(() => {
    if (
      props.status &&
      !(ProgressStatuses as readonly string[]).includes(props.status) &&
      percentNumber() >= 100
    ) {
      return 'success';
    }
    if (!props.status && percentNumber() >= 100) return 'success';
    return props.status || 'normal';
  });

  const isLineType = () => type() === 'line';
  const isPureLineType = () => isLineType() && !props.steps;

  const progressInfo = () => {
    if (!showInfo()) return null;
    const successPercent = getSuccessPercent(props);
    let text: JSX.Element | undefined;
    const formatter: (percent?: number, successPercent?: number) => JSX.Element =
      (props.format as any) || ((number: number) => `${number}%`);
    const isBrightInnerColor = () =>
      isLineType() && strokeColorIsBright() && infoPosition() === 'inner';
    if (
      infoPosition() === 'inner' ||
      props.format ||
      (progressStatus() !== 'exception' && progressStatus() !== 'success')
    ) {
      text = formatter(validProgress(props.percent), validProgress(successPercent));
    } else if (progressStatus() === 'exception') {
      text = isLineType() ? <CloseCircleFilled /> : <CloseOutlined />;
    } else if (progressStatus() === 'success') {
      text = isLineType() ? <CheckCircleFilled /> : <CheckOutlined />;
    }
    return (
      <span
        class={[
          `${prefixCls()}-indicator`,
          isBrightInnerColor() && `${prefixCls()}-indicator-bright`,
          isPureLineType() && `${prefixCls()}-indicator-${infoAlign()}`,
          isPureLineType() && `${prefixCls()}-indicator-${infoPosition()}`,
          cn().indicator,
        ]}
        style={sty().indicator}
        title={typeof text === 'string' ? text : undefined}
      >
        {text}
      </span>
    );
  };

  const rootClass = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-status-${progressStatus()}`,
    type() !== 'line' && `${prefixCls()}-${type() === 'dashboard' ? 'circle' : type()}`,
    type() === 'circle' && (getSize(size(), 'circle')[0] as number) <= 20 && `${prefixCls()}-inline-circle`,
    isPureLineType() && `${prefixCls()}-line`,
    isPureLineType() && `${prefixCls()}-line-align-${infoAlign()}`,
    isPureLineType() && `${prefixCls()}-line-position-${infoPosition()}`,
    !!props.steps && `${prefixCls()}-steps`,
    showInfo() && `${prefixCls()}-show-info`,
    size() === 'small' && `${prefixCls()}-small`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    props.class,
    props.rootClassName,
    cn().root,
  ];

  return (
    <div
      ref={props.ref}
      style={mergeStyles(sty().root, props.style)}
      class={rootClass()}
      role="progressbar"
      aria-valuenow={validProgress(props.percent ?? 0)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      id={props.id}
    >
      <Show when={isLineType()}>
        <Show
          when={props.steps}
          fallback={
            <Line
              prefixCls={prefixCls()}
              classNames={cn()}
              styles={sty()}
              strokeColor={strokeColorNotArray()}
              direction={config.direction}
              percent={props.percent}
              size={size()}
              strokeWidth={props.strokeWidth}
              strokeLinecap={props.strokeLinecap}
              railColor={props.railColor}
              trailColor={props.trailColor}
              success={props.success}
              percentPosition={{ align: infoAlign(), type: infoPosition() }}
            >
              {progressInfo()}
            </Line>
          }
        >
          <Steps
            prefixCls={prefixCls()}
            classNames={cn()}
            styles={sty()}
            strokeColor={strokeColorNotGradient() as any}
            steps={
              isPlainObject(props.steps)
                ? (props.steps as { count: number }).count
                : (props.steps as number)
            }
            rounding={props.rounding}
            percent={props.percent}
            strokeWidth={props.strokeWidth}
            railColor={props.railColor}
            trailColor={props.trailColor}
            size={size()}
          >
            {progressInfo()}
          </Steps>
        </Show>
      </Show>
      <Show when={type() === 'circle' || type() === 'dashboard'}>
        <Circle
          prefixCls={prefixCls()}
          classNames={cn()}
          styles={sty()}
          strokeColor={strokeColorNotArray()}
          percent={props.percent}
          success={props.success}
          size={size()}
          strokeWidth={props.strokeWidth}
          strokeLinecap={props.strokeLinecap}
          railColor={props.railColor}
          trailColor={props.trailColor}
          gapDegree={props.gapDegree}
          gapPlacement={props.gapPlacement}
          gapPosition={props.gapPosition}
          type={type()}
          steps={props.steps}
          direction={config.direction}
          progressStatus={progressStatus()}
        >
          {progressInfo()}
        </Circle>
      </Show>
    </div>
  );
}

export default Progress;
