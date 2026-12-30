import {
  children as resolveChildren,
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { RightOutlined } from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import { useLocale } from '../locale/useLocale';
import styleFn, { prepareComponentToken } from './style';

export type CollapseActiveKey = string | number | Array<string | number>;
export type CollapseExpandIconPlacement = 'start' | 'end';
export type CollapseSize = 'small' | 'middle' | 'large';
export type CollapseCollapsible = 'header' | 'icon' | 'disabled';

export interface CollapseClassNames {
  root?: string;
  header?: string;
  title?: string;
  body?: string;
  extra?: string;
  icon?: string;
}
export interface CollapseStyles {
  root?: JSX.CSSProperties | string;
  header?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  body?: JSX.CSSProperties | string;
  extra?: JSX.CSSProperties | string;
  icon?: JSX.CSSProperties | string;
}

export interface CollapsePanelProps {
  key?: string | number;
  panelKey?: string | number;
  header?: JSX.Element;
  label?: JSX.Element;
  children?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  collapsible?: CollapseCollapsible;
  disabled?: boolean;
  className?: string;
  style?: JSX.CSSProperties | string;
  classNames?: { header?: string; title?: string; body?: string; extra?: string; icon?: string };
  styles?: { header?: JSX.CSSProperties | string; title?: JSX.CSSProperties | string; body?: JSX.CSSProperties | string; extra?: JSX.CSSProperties | string; icon?: JSX.CSSProperties | string };
  prefixCls?: string;
  [key: string]: any;
}

export interface CollapseItemType extends CollapsePanelProps {
  key: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
}

const PANEL_MARKER = '__ANTD_SOLID_COLLAPSE_PANEL__';

export interface CollapsePanelDescriptor {
  [PANEL_MARKER]: true;
  props: CollapsePanelProps;
}

export function CollapsePanel(props: CollapsePanelProps): JSX.Element {
  return { [PANEL_MARKER]: true, props } as unknown as JSX.Element;
}

export function isCollapsePanelDescriptor(node: unknown): node is CollapsePanelDescriptor {
  return !!node && typeof node === 'object' && (node as any)[PANEL_MARKER] === true;
}

export interface CollapseProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: CollapseClassNames;
  styles?: CollapseStyles;
  activeKey?: CollapseActiveKey;
  defaultActiveKey?: CollapseActiveKey;
  accordion?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  size?: CollapseSize;
  expandIconPlacement?: CollapseExpandIconPlacement;
  /** @deprecated Use `expandIconPlacement`. */
  expandIconPosition?: CollapseExpandIconPlacement;
  expandIcon?: (panelProps: {
    isActive: boolean;
    panelKey: string;
    collapsible?: CollapseCollapsible;
    [key: string]: any;
  }) => JSX.Element;
  items?: CollapseItemType[];
  children?: JSX.Element;
  destroyOnHidden?: boolean;
  /** @deprecated Use `destroyOnHidden`. */
  destroyInactivePanel?: boolean;
  collapsible?: CollapseCollapsible;
  onChange?: (keys: string[]) => void;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Collapse', styleFn as (token: StyleToken) => any, {
  prefixName: 'collapse',
  prepareComponentToken,
});

function normalizeKeys(key: CollapseActiveKey | undefined): string[] {
  if (key === undefined || key === null) return [];
  if (Array.isArray(key)) return key.map(String);
  if (typeof key === 'string' || typeof key === 'number') return [String(key)];
  return [];
}

export function Collapse(props: CollapseProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const locale = useLocale('Text', { expand: 'Expand', collapse: 'Collapse' });
  const [internalKeys, setInternalKeys] = createSignal<string[]>(
    normalizeKeys(props.defaultActiveKey),
  );
  const [renderedKeys, setRenderedKeys] = createSignal<Set<string>>(new Set());

  const activeKeys = createMemo(() =>
    props.activeKey !== undefined ? normalizeKeys(props.activeKey) : internalKeys(),
  );

  const resolvedChildren = resolveChildren(() => props.children);

  const panels = createMemo<CollapsePanelProps[]>(() => {
    if (props.items) {
      return props.items.map((item) => ({
        ...item,
        panelKey: item.key,
        header: item.label ?? item.header,
      }));
    }
    return resolvedChildren
      .toArray()
      .filter(isCollapsePanelDescriptor)
      .map((descriptor) => {
        const p = descriptor.props;
        return {
          ...p,
          panelKey: p.panelKey ?? p.key,
          header: p.header ?? p.label,
        };
      });
  });

  const toggle = (key: string) => {
    const current = activeKeys();
    let next: string[];
    if (props.accordion) {
      next = current[0] === key ? [] : [key];
    } else {
      next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
    }
    if (props.activeKey === undefined) setInternalKeys(next);
    if (next.includes(key)) {
      setRenderedKeys((prev) => new Set([...prev, key]));
    }
    props.onChange?.(next);
  };

  // Keep panels that have been active rendered (for destroyOnHidden=false).
  createEffect(
    () => activeKeys(),
    (keys) => {
      if (keys.length) {
        setRenderedKeys((prev) => {
          const next = new Set(prev);
          keys.forEach((k) => next.add(k));
          return next;
        });
      }
    },
  );

  const placement = () => props.expandIconPlacement ?? props.expandIconPosition ?? 'start';
  const size = () => props.size ?? 'middle';
  const bordered = () => props.bordered !== false;
  const destroyOnHidden = () => props.destroyOnHidden ?? props.destroyInactivePanel ?? false;
  const isRtl = () => config.direction === 'rtl';

  const panelCls = (panel: CollapsePanelProps, active: boolean) => [
    `${prefixCls()}-item`,
    active && `${prefixCls()}-item-active`,
    (panel.disabled || panel.collapsible === 'disabled') && `${prefixCls()}-item-disabled`,
    !(panel.showArrow !== false) && `${prefixCls()}-no-arrow`,
    panel.className,
  ];

  const renderIcon = (panel: CollapsePanelProps, active: boolean) => {
    const collapsible = panel.collapsible ?? props.collapsible;
    const iconInteractive = collapsible === 'header' || collapsible === 'icon';
    let icon: JSX.Element;
    if (typeof props.expandIcon === 'function') {
      icon = props.expandIcon({
        ...panel,
        isActive: active,
        panelKey: String(panel.panelKey ?? panel.key ?? ''),
        collapsible,
      });
    } else {
      icon = (
        <RightOutlined
          class={`${prefixCls()}-arrow`}
          rotate={active ? (isRtl() ? -90 : 90) : undefined}
          aria-label={iconInteractive ? (active ? locale().collapse : locale().expand) : undefined}
          aria-hidden={iconInteractive ? undefined : 'true'}
        />
      );
    }
    return icon;
  };

  const renderPanel = (panel: CollapsePanelProps) => {
    const key = String(panel.panelKey ?? panel.key ?? '');
    const active = () => activeKeys().includes(key);
    const disabled = () => !!panel.disabled || panel.collapsible === 'disabled';
    const collapsible = () => panel.collapsible ?? props.collapsible;
    const clickTarget = () =>
      collapsible() === 'header' ? 'title' : collapsible() === 'icon' ? 'icon' : 'header';

    const handleToggle = (e?: Event) => {
      if (disabled()) return;
      e?.stopPropagation?.();
      toggle(key);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (disabled()) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) handleToggle(e);
      }
    };

    const interactiveProps = (target: 'header' | 'title' | 'icon') => {
      if (clickTarget() !== target) return {};
      return {
        role: props.accordion ? 'tab' : 'button',
        tabindex: disabled() ? -1 : 0,
        'aria-expanded': active() ? 'true' : 'false',
        'aria-disabled': disabled() ? 'true' : undefined,
        'aria-controls': active() ? `${prefixCls()}-panel-${key}` : undefined,
        onClick: handleToggle,
        onKeyDown,
      };
    };

    const showArrow = panel.showArrow !== false;
    const shouldRenderContent = () =>
      active() || panel.forceRender || (!destroyOnHidden() && renderedKeys().has(key));

    return (
      <div class={panelCls(panel, active())} style={mergeStyles(panel.style)}>
        <div
          class={[
            `${prefixCls()}-header`,
            collapsible() === 'header' && `${prefixCls()}-collapsible-header`,
            collapsible() === 'icon' && `${prefixCls()}-collapsible-icon`,
            props.classNames?.header,
            panel.classNames?.header,
          ]}
          style={mergeStyles((props.styles as any)?.header, panel.styles?.header)}
          {...(interactiveProps('header') as any)}
        >
          <Show when={showArrow}>
            <div
              class={[`${prefixCls()}-expand-icon`, props.classNames?.icon, panel.classNames?.icon]}
              style={mergeStyles((props.styles as any)?.icon, panel.styles?.icon)}
              {...(interactiveProps('icon') as any)}
            >
              {renderIcon(panel, active())}
            </div>
          </Show>
          <span
            class={[`${prefixCls()}-title`, props.classNames?.title, panel.classNames?.title]}
            style={mergeStyles((props.styles as any)?.title, panel.styles?.title)}
            {...(interactiveProps('title') as any)}
          >
            {panel.header ?? panel.label}
          </span>
          <Show when={panel.extra !== undefined && panel.extra !== null && typeof panel.extra !== 'boolean'}>
            <div
              class={[`${prefixCls()}-extra`, props.classNames?.extra, panel.classNames?.extra]}
              style={mergeStyles((props.styles as any)?.extra, panel.styles?.extra)}
            >
              {panel.extra}
            </div>
          </Show>
        </div>
        <Show when={shouldRenderContent()}>
          <div
            id={`${prefixCls()}-panel-${key}`}
            role="tabpanel"
            class={[
              `${prefixCls()}-panel`,
              !active() && `${prefixCls()}-panel-inactive`,
              !active() && `${prefixCls()}-panel-hidden`,
            ]}
          >
            <div
              class={[`${prefixCls()}-body`, props.classNames?.body, panel.classNames?.body]}
              style={mergeStyles((props.styles as any)?.body, panel.styles?.body)}
            >
              {panel.children}
            </div>
          </div>
        </Show>
      </div>
    );
  };

  return (
    <div
      ref={props.ref}
      id={props.id}
      role={props.accordion ? 'tablist' : undefined}
      class={[
        prefixCls(),
        hashId(),
        `${prefixCls()}-icon-placement-${placement()}`,
        !bordered() && `${prefixCls()}-borderless`,
        isRtl() && `${prefixCls()}-rtl`,
        props.ghost && `${prefixCls()}-ghost`,
        size() === 'large' && `${prefixCls()}-large`,
        size() === 'small' && `${prefixCls()}-small`,
        props.class,
        props.rootClassName,
        props.classNames?.root,
      ]}
      style={mergeStyles(props.styles?.root, props.style)}
    >
      <For each={panels()}>{(panel) => renderPanel(panel)}</For>
    </div>
  );
}

Collapse.Panel = CollapsePanel;

export default Collapse;
