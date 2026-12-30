import { createMemo, createSignal, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  DownOutlined,
  LeftOutlined,
  RightOutlined,
  UpOutlined,
} from '@antd-solid/icons';
import { isNumber } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useLocale } from '../locale/useLocale';
import type { ShowCollapsibleIconMode, SplitterStyles } from './interface';

function getValidNumber(num: number): number {
  return isNumber(num) && Number.isFinite(num) ? Math.round(num) : 0;
}

function getAriaLabel(icon: unknown, defaultLabel: string): string {
  if (icon && typeof icon === 'object') {
    const maybeNode = icon as { getAttribute?: (name: string) => string | null };
    if (typeof maybeNode.getAttribute === 'function') {
      return maybeNode.getAttribute('aria-label') || defaultLabel;
    }
  }
  return defaultLabel;
}

const DOUBLE_CLICK_TIME_GAP = 300;

export interface SplitBarProps {
  prefixCls: string;
  rootPrefixCls: string;
  vertical: boolean;
  index: number;
  active: boolean;
  ariaNow: number;
  ariaMin: number;
  ariaMax: number;
  resizable: boolean;
  draggerIcon?: JSX.Element;
  draggerStyle?: SplitterStyles['dragger'];
  draggerClassName?: { default?: string; active?: string };
  collapsibleIcon?: {
    start?: JSX.Element;
    end?: JSX.Element;
  };
  startCollapsible: boolean;
  endCollapsible: boolean;
  showStartCollapsibleIcon: ShowCollapsibleIconMode;
  showEndCollapsibleIcon: ShowCollapsibleIconMode;
  onDraggerDoubleClick?: (index: number) => void;
  onOffsetStart: (index: number) => void;
  onOffsetUpdate: (index: number, offsetX: number, offsetY: number, lazyEnd?: boolean) => void;
  onOffsetEnd: (lazyEnd?: boolean) => void;
  onCollapse: (index: number, type: 'start' | 'end') => void;
  lazy?: boolean;
  containerSize: number;
}

export function SplitBar(props: SplitBarProps) {
  const splitBarPrefixCls = () => `${props.prefixCls}-bar`;
  const locale = useLocale('Splitter', {
    toggleStartPanel: 'Toggle start panel',
    toggleEndPanel: 'Toggle end panel',
  });
  const varName = (name: string) => `--${props.rootPrefixCls}-splitter-${name}`;

  let lastClickTime = 0;
  let startPos: [number, number] | null = null;
  let constrainedOffsetValue = 0;
  let removeListeners: (() => void) | undefined;

  const [constrainedOffset, setConstrainedOffset] = createSignal(0);

  const cleanupListeners = () => {
    removeListeners?.();
    removeListeners = undefined;
  };

  onSettled(() => () => {
    cleanupListeners();
  });

  const getConstrainedOffset = (rawOffset: number): number => {
    const containerSize = props.containerSize || 0;
    const currentPos = (containerSize * props.ariaNow) / 100;
    const newPos = currentPos + rawOffset;
    const minAllowed = Math.max(0, (containerSize * props.ariaMin) / 100);
    const maxAllowed = Math.min(containerSize, (containerSize * props.ariaMax) / 100);
    const clampedPos = Math.max(minAllowed, Math.min(maxAllowed, newPos));
    return clampedPos - currentPos;
  };

  const handleLazyMove = (offsetX: number, offsetY: number) => {
    const next = getConstrainedOffset(props.vertical ? offsetY : offsetX);
    constrainedOffsetValue = next;
    setConstrainedOffset(next);
  };

  const handleLazyEnd = () => {
    const offset = constrainedOffsetValue;
    const constrainedOffsetX = props.vertical ? 0 : offset;
    const constrainedOffsetY = props.vertical ? offset : 0;
    props.onOffsetUpdate(props.index, constrainedOffsetX, constrainedOffsetY, true);
    constrainedOffsetValue = 0;
    setConstrainedOffset(0);
    props.onOffsetEnd(true);
  };

  const attachListeners = (initial: [number, number]) => {
    cleanupListeners();
    let active = true;

    const updateOffset = (offsetX: number, offsetY: number) => {
      if (props.lazy) {
        handleLazyMove(offsetX, offsetY);
      } else {
        props.onOffsetUpdate(props.index, offsetX, offsetY);
      }
    };

    const finish = () => {
      if (!active) return;
      active = false;
      if (props.lazy) {
        handleLazyEnd();
      } else {
        props.onOffsetEnd();
      }
      startPos = null;
      cleanupListeners();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!active) return;
      updateOffset(e.pageX - initial[0], e.pageY - initial[1]);
    };
    const onMouseUp = () => finish();
    const handleTouchMove = (e: TouchEvent) => {
      if (!active || e.touches.length !== 1) return;
      const touch = e.touches[0];
      updateOffset(touch.pageX - initial[0], touch.pageY - initial[1]);
    };
    const handleTouchEnd = () => finish();

    const eventHandlerMap: Record<string, EventListener> = {
      mousemove: onMouseMove as EventListener,
      mouseup: onMouseUp,
      touchmove: handleTouchMove as EventListener,
      touchend: handleTouchEnd,
      touchcancel: handleTouchEnd,
    };
    for (const [event, handler] of Object.entries(eventHandlerMap)) {
      window.addEventListener(event, handler);
    }
    removeListeners = () => {
      for (const [event, handler] of Object.entries(eventHandlerMap)) {
        window.removeEventListener(event, handler);
      }
    };
  };

  const onMouseDown = (e: MouseEvent) => {
    e.stopPropagation();
    const currentTime = Date.now();
    const timeGap = currentTime - lastClickTime;
    if (timeGap > 0 && timeGap < DOUBLE_CLICK_TIME_GAP) {
      // Prevent drag start if it's a double-click action
      return;
    }
    lastClickTime = currentTime;
    if (props.resizable && e.currentTarget) {
      const initial: [number, number] = [e.pageX, e.pageY];
      startPos = initial;
      props.onOffsetStart(props.index);
      attachListeners(initial);
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    if (props.resizable && e.touches.length === 1) {
      const touch = e.touches[0];
      const initial: [number, number] = [touch.pageX, touch.pageY];
      startPos = initial;
      props.onOffsetStart(props.index);
      attachListeners(initial);
    }
  };

  const onCollapseKeyDown = (e: KeyboardEvent, type: 'start' | 'end') => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      props.onCollapse(props.index, type);
    }
  };

  const getVisibilityClass = (mode: ShowCollapsibleIconMode) => {
    switch (mode) {
      case true:
        return `${splitBarPrefixCls()}-collapse-bar-always-visible`;
      case false:
        return `${splitBarPrefixCls()}-collapse-bar-always-hidden`;
      case 'auto':
      default:
        return `${splitBarPrefixCls()}-collapse-bar-hover-only`;
    }
  };

  const icons = createMemo(() => {
    const customize = props.collapsibleIcon;
    const vertical = props.vertical;
    const startCustomize = customize?.start !== undefined;
    const endCustomize = customize?.end !== undefined;
    const startIcon = vertical
      ? startCustomize
        ? customize!.start
        : <UpOutlined />
      : startCustomize
        ? customize!.start
        : <LeftOutlined />;
    const endIcon = vertical
      ? endCustomize
        ? customize!.end
        : <DownOutlined />
      : endCustomize
        ? customize!.end
        : <RightOutlined />;
    return { startIcon, endIcon, startCustomize, endCustomize };
  });

  const draggerStyle = () => {
    const defaultStyle = props.draggerStyle?.default;
    const activeStyle = props.active ? props.draggerStyle?.active : undefined;
    if (defaultStyle === undefined && activeStyle === undefined) return undefined;
    return mergeStyles(defaultStyle, activeStyle);
  };

  return (
    <div class={splitBarPrefixCls()}>
      {props.lazy && (
        <div
          class={[
            `${splitBarPrefixCls()}-preview`,
            {
              [`${splitBarPrefixCls()}-preview-active`]: !!constrainedOffset(),
            },
          ]}
          style={{ [varName('bar-preview-offset')]: `${constrainedOffset()}px` }}
        />
      )}
      <div
        style={draggerStyle()}
        class={[
          `${splitBarPrefixCls()}-dragger`,
          {
            [`${splitBarPrefixCls()}-dragger-disabled`]: !props.resizable,
            [`${splitBarPrefixCls()}-dragger-active`]: props.active,
            [`${splitBarPrefixCls()}-dragger-customize`]: props.draggerIcon !== undefined,
          },
          props.draggerClassName?.default,
          props.active && props.draggerClassName?.active,
        ]}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        onDblClick={() => props.onDraggerDoubleClick?.(props.index)}
        role="separator"
        aria-disabled={!props.resizable ? "true" : "false"}
        aria-orientation={props.vertical ? 'horizontal' : 'vertical'}
        aria-valuenow={getValidNumber(props.ariaNow)}
        aria-valuemin={getValidNumber(props.ariaMin)}
        aria-valuemax={getValidNumber(props.ariaMax)}
      >
        {props.draggerIcon !== undefined ? (
          <div class={`${splitBarPrefixCls()}-dragger-icon`}>{props.draggerIcon}</div>
        ) : null}
      </div>
      {props.startCollapsible && (
        <div
          class={[
            `${splitBarPrefixCls()}-collapse-bar`,
            `${splitBarPrefixCls()}-collapse-bar-start`,
            {
              [`${splitBarPrefixCls()}-collapse-bar-customize`]: icons().startCustomize,
            },
            getVisibilityClass(props.showStartCollapsibleIcon),
          ]}
          role="button"
          tabindex={0}
          aria-label={getAriaLabel(icons().startIcon, locale().toggleStartPanel)}
          onClick={() => props.onCollapse(props.index, 'start')}
          onKeyDown={(e) => onCollapseKeyDown(e, 'start')}
        >
          <span
            class={[
              `${splitBarPrefixCls()}-collapse-icon`,
              `${splitBarPrefixCls()}-collapse-start`,
            ]}
          >
            {icons().startIcon}
          </span>
        </div>
      )}
      {props.endCollapsible && (
        <div
          class={[
            `${splitBarPrefixCls()}-collapse-bar`,
            `${splitBarPrefixCls()}-collapse-bar-end`,
            {
              [`${splitBarPrefixCls()}-collapse-bar-customize`]: icons().endCustomize,
            },
            getVisibilityClass(props.showEndCollapsibleIcon),
          ]}
          role="button"
          tabindex={0}
          aria-label={getAriaLabel(icons().endIcon, locale().toggleEndPanel)}
          onClick={() => props.onCollapse(props.index, 'end')}
          onKeyDown={(e) => onCollapseKeyDown(e, 'end')}
        >
          <span
            class={[
              `${splitBarPrefixCls()}-collapse-icon`,
              `${splitBarPrefixCls()}-collapse-end`,
            ]}
          >
            {icons().endIcon}
          </span>
        </div>
      )}
    </div>
  );
}

export default SplitBar;
