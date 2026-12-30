import { createContext, createSignal, onSettled, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { createControllable } from '@antd-solid/foundation';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import styleFn from './style';

interface LayoutContextValue {
  registerSider: () => void;
}

const LayoutContext = createContext<LayoutContextValue>({
  registerSider: () => {},
});

export interface LayoutProps {
  hasSider?: boolean;
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
  component?: string | ((props: any) => JSX.Element);
}

export interface LayoutSectionProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
}

const useStyle = genStyleHooks('Layout', styleFn as (token: StyleToken) => any, {
  prefixName: 'layout',
});

export function Layout(props: LayoutProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const [detected, setDetected] = createSignal(false);
  const ctx: LayoutContextValue = {
    registerSider: () => setDetected(true),
  };

  return (
    <LayoutContext value={ctx}>
      <Dynamic
        component={props.component ?? 'section'}
        id={props.id}
        class={[
          hashId(),
          prefixCls(),
          (props.hasSider || detected()) && `${prefixCls()}-has-sider`,
          props.class,
        ]}
        style={props.style}
      >
        {props.children}
      </Dynamic>
    </LayoutContext>
  );
}

export function Header(props: LayoutSectionProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  return (
    <header id={props.id} class={[hashId(), `${prefixCls()}-header`, props.class]} style={props.style}>
      {props.children}
    </header>
  );
}

export function Content(props: LayoutSectionProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  return (
    <main id={props.id} class={[hashId(), `${prefixCls()}-content`, props.class]} style={props.style}>
      {props.children}
    </main>
  );
}

export function Footer(props: LayoutSectionProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  return (
    <footer id={props.id} class={[hashId(), `${prefixCls()}-footer`, props.class]} style={props.style}>
      {props.children}
    </footer>
  );
}

export interface SiderProps extends LayoutSectionProps {
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean, type: 'clickTrigger' | 'responsive') => void;
  width?: number | string;
  collapsedWidth?: number | string;
  trigger?: JSX.Element | null;
  theme?: 'dark' | 'light';
  reverseArrow?: boolean;
}

export function Sider(props: SiderProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const layout = useContext(LayoutContext);

  onSettled(() => {
    layout.registerSider();
  });

  const [collapsed, setCollapsed] = createControllable<boolean>(
    {
      get value() {
        return props.collapsed;
      },
      get defaultValue() {
        return props.defaultCollapsed;
      },
      onChange: (next) => props.onCollapse?.(next, 'clickTrigger'),
    },
    false,
  );

  const toCss = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);
  const currentWidth = () => {
    const raw = collapsed() ? props.collapsedWidth ?? 80 : props.width ?? 200;
    return toCss(raw);
  };

  const style = () => {
    const width = currentWidth();
    const base: JSX.CSSProperties = {
      flex: `0 0 ${width}`,
      width,
      'min-width': width,
      'max-width': width,
    };
    return mergeStyles(props.style, base);
  };

  const showTrigger = () => props.collapsible || props.trigger !== undefined;

  return (
    <aside
      id={props.id}
      class={[
        hashId(),
        `${prefixCls()}-sider`,
        collapsed() && `${prefixCls()}-sider-collapsed`,
        props.theme === 'light' && `${prefixCls()}-sider-light`,
        props.collapsible && `${prefixCls()}-sider-has-trigger`,
        props.class,
      ]}
      style={style()}
    >
      <div class={`${prefixCls()}-sider-children`}>{props.children}</div>
      <Show when={showTrigger() && props.trigger !== null}>
        <div
          class={`${prefixCls()}-sider-trigger`}
          style={{ width: currentWidth() }}
          role="button"
          tabindex={0}
          aria-label={collapsed() ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(!collapsed())}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setCollapsed(!collapsed());
            }
          }}
        >
          {props.trigger ?? (
            <span
              style={{
                display: 'inline-block',
                transform: `rotate(${(collapsed() ? props.reverseArrow : !props.reverseArrow) ? 180 : 0}deg)`,
                transition: 'transform 0.2s',
              }}
            >
              ‹
            </span>
          )}
        </div>
      </Show>
    </aside>
  );
}

export default Layout;
