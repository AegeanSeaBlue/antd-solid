import { children as resolveChildren, createMemo, createSignal, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';

export interface CardClassNames {
  root?: string;
  header?: string;
  title?: string;
  extra?: string;
  cover?: string;
  body?: string;
  actions?: string;
}
export interface CardStyles {
  root?: JSX.CSSProperties | string;
  header?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  extra?: JSX.CSSProperties | string;
  cover?: JSX.CSSProperties | string;
  body?: JSX.CSSProperties | string;
  actions?: JSX.CSSProperties | string;
}
export type CardSemanticValue<T> = T | ((info: { props: CardProps }) => T);

export interface CardTab {
  key: string;
  tab: JSX.Element;
  disabled?: boolean;
  [key: string]: any;
}

export interface CardProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: CardSemanticValue<CardClassNames>;
  styles?: CardSemanticValue<CardStyles>;
  title?: JSX.Element;
  extra?: JSX.Element;
  loading?: boolean;
  bordered?: boolean;
  variant?: 'border' | 'borderless';
  size?: 'default' | 'small' | 'medium' | 'middle';
  type?: 'inner' | string;
  cover?: JSX.Element;
  actions?: JSX.Element[];
  tabList?: CardTab[];
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  tabBarExtraContent?: JSX.Element;
  tabProps?: {
    activeKey?: string;
    defaultActiveKey?: string;
    onChange?: (key: string) => void;
    [key: string]: any;
  };
  onTabChange?: (key: string) => void;
  hoverable?: boolean;
  children?: JSX.Element;
  id?: string;
  onClick?: (e: MouseEvent) => void;
  ref?: (el: HTMLElement) => void;
  /** @deprecated Use `styles.header`. */
  headStyle?: JSX.CSSProperties | string;
  /** @deprecated Use `styles.body`. */
  bodyStyle?: JSX.CSSProperties | string;
}

const useStyle = genStyleHooks('Card', styleFn as (token: StyleToken) => any, {
  prefixName: 'card',
  prepareComponentToken,
});

const CARD_GRID_MARKER = '__ANTD_SOLID_CARD_GRID__';
const CARD_GRID_DISPLAY = '__ANTD_SOLID_CARD_GRID_DISPLAY__';

export interface CardGridProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  hoverable?: boolean;
  children?: JSX.Element;
  id?: string;
  [key: string]: any;
}

export interface CardGridDescriptor {
  [CARD_GRID_MARKER]: true;
  [CARD_GRID_DISPLAY]?: (props: CardGridProps, prefixCls: string, hashId: string) => JSX.Element;
  props: CardGridProps;
}

export function CardGridRender(props: { prefixCls: string; hashId: string; gridProps: CardGridProps }) {
  const hoverable = () => props.gridProps.hoverable !== false;
  return (
    <div
      {...props.gridProps}
      class={[
        `${props.prefixCls}-grid`,
        props.hashId,
        hoverable() && `${props.prefixCls}-grid-hoverable`,
        props.gridProps.class,
      ]}
      style={mergeStyles(props.gridProps.style)}
    >
      {props.gridProps.children}
    </div>
  );
}

export function CardGrid(props: CardGridProps): JSX.Element {
  const descriptor: CardGridDescriptor = {
    [CARD_GRID_MARKER]: true,
    props,
  };
  return descriptor as unknown as JSX.Element;
}

export function isCardGridDescriptor(node: unknown): node is CardGridDescriptor {
  return !!node && typeof node === 'object' && (node as any)[CARD_GRID_MARKER] === true;
}

export interface CardMetaProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  avatar?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
}

export function CardMeta(props: CardMetaProps) {
  const config = useConfig();
  const prefixCls = () => props.prefixCls ?? config.getPrefixCls('card');
  return (
    <div class={[`${prefixCls()}-meta`, props.class]} style={mergeStyles(props.style)}>
      <Show when={props.avatar}>
        <div class={`${prefixCls()}-meta-avatar`}>{props.avatar}</div>
      </Show>
      <Show when={props.title || props.description || props.children}>
        <div class={`${prefixCls()}-meta-section`}>
          <Show when={props.title}>
            <div class={`${prefixCls()}-meta-title`}>{props.title}</div>
          </Show>
          <Show when={props.description}>
            <div class={`${prefixCls()}-meta-description`}>{props.description}</div>
          </Show>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

function CardImpl(props: CardProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const resolved = resolveChildren(() => props.children);
  const [internalTab, setInternalTab] = createSignal<string | undefined>(props.defaultActiveTabKey);

  const resolveSemantic = <T,>(value: CardSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: CardProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const mergedSize = () => {
    const s = props.size ?? config.componentSize ?? 'medium';
    return s === 'middle' ? 'medium' : s;
  };
  const variant = () => props.variant ?? (props.bordered === false ? 'borderless' : 'border');

  const childNodes = createMemo(() => resolved.toArray());
  const isContainGrid = () => childNodes().some(isCardGridDescriptor);

  const activeTabKey = () => props.activeTabKey ?? props.tabProps?.activeKey;
  const mergedActiveTab = () =>
    activeTabKey() !== undefined ? activeTabKey() : (internalTab() ?? props.tabProps?.defaultActiveKey);

  const handleTabChange = (key: string) => {
    if (activeTabKey() === undefined && props.tabProps?.activeKey === undefined) {
      setInternalTab(key);
    }
    props.tabProps?.onChange?.(key);
    props.onTabChange?.(key);
  };

  const hasHead = () => !!props.title || !!props.extra || (props.tabList && props.tabList.length > 0);
  const hasBody = () => props.loading || childNodes().length > 0;

  const loadingBlock = (
    <div class={`${prefixCls()}-loading-block`} aria-busy="true">
      <div class={`${prefixCls()}-loading-block-item`} style={{ width: '38%' }} />
      <div class={`${prefixCls()}-loading-block-item`} style={{ width: '100%' }} />
      <div class={`${prefixCls()}-loading-block-item`} style={{ width: '86%' }} />
      <div class={`${prefixCls()}-loading-block-item`} style={{ width: '62%' }} />
    </div>
  );

  return (
    <div
      ref={props.ref}
      id={props.id}
      class={[
        prefixCls(),
        hashId(),
        props.loading && `${prefixCls()}-loading`,
        variant() !== 'borderless' && `${prefixCls()}-bordered`,
        props.hoverable && `${prefixCls()}-hoverable`,
        isContainGrid() && `${prefixCls()}-contain-grid`,
        props.tabList?.length && `${prefixCls()}-contain-tabs`,
        mergedSize() === 'small' && `${prefixCls()}-small`,
        props.type && `${prefixCls()}-type-${props.type}`,
        config.direction === 'rtl' && `${prefixCls()}-rtl`,
        props.class,
        props.rootClassName,
        cn().root,
      ]}
      style={mergeStyles((sty() as any).root, props.style)}
      onClick={(e) => props.onClick?.(e)}
    >
      <Show when={hasHead()}>
        <div
          class={[`${prefixCls()}-head`, cn().header]}
          style={mergeStyles(props.headStyle, sty().header)}
        >
          <div class={`${prefixCls()}-head-wrapper`}>
            <Show when={props.title}>
              <div class={[`${prefixCls()}-head-title`, cn().title]} style={sty().title}>
                {props.title}
              </div>
            </Show>
            <Show when={props.extra}>
              <div class={[`${prefixCls()}-extra`, cn().extra]} style={sty().extra}>
                {props.extra}
              </div>
            </Show>
          </div>
          <Show when={props.tabList && props.tabList.length}>
            <div class={`${prefixCls()}-head-tabs`} role="tablist">
              <For each={props.tabList}>
                {(tab) => (
                  <button
                    type="button"
                    role="tab"
                    disabled={tab.disabled}
                    aria-selected={mergedActiveTab() === tab.key ? "true" : "false"}
                    class={[`${prefixCls()}-head-tab`, mergedActiveTab() === tab.key && 'is-active']}
                    onClick={() => {
                      if (!tab.disabled) handleTabChange(tab.key);
                    }}
                  >
                    {tab.tab}
                  </button>
                )}
              </For>
              {props.tabBarExtraContent}
            </div>
          </Show>
        </div>
      </Show>

      <Show when={props.cover}>
        <div class={[`${prefixCls()}-cover`, cn().cover]} style={sty().cover}>
          {props.cover}
        </div>
      </Show>

      <Show when={hasBody()}>
        <div
          class={[`${prefixCls()}-body`, cn().body]}
          style={mergeStyles(props.bodyStyle, sty().body)}
        >
          <Show when={props.loading} fallback={
            <For each={childNodes()}>
              {(node) =>
                isCardGridDescriptor(node) ? (
                  <CardGridRender prefixCls={prefixCls()} hashId={hashId()} gridProps={node.props} />
                ) : (
                  node as JSX.Element
                )
              }
            </For>
          }>
            {loadingBlock}
          </Show>
        </div>
      </Show>

      <Show when={props.actions && props.actions.length}>
        <ul class={[`${prefixCls()}-actions`, cn().actions]} style={sty().actions}>
          <For each={props.actions}>
            {(action, index) => (
              <li style={{ width: `${100 / props.actions!.length}%` }} data-index={index()}>
                <span>{action}</span>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}

export type CardComponent = ((props: CardProps) => JSX.Element) & {
  Grid: typeof CardGrid;
  Meta: typeof CardMeta;
};

export const Card = Object.assign(CardImpl, { Grid: CardGrid, Meta: CardMeta }) as CardComponent;

export default Card;
