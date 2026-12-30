import type { JSX } from '@solidjs/web';

export type Orientation = 'horizontal' | 'vertical';
export type ShowCollapsibleIconMode = boolean | 'auto';

export interface PanelCollapsibleConfig {
  start?: boolean;
  end?: boolean;
  showCollapsibleIcon?: ShowCollapsibleIconMode;
}

export interface SplitterCollapsibleConfig {
  start?: boolean;
  end?: boolean;
  showCollapsibleIcon?: ShowCollapsibleIconMode;
  /** Enable flex-basis transition when collapsing/expanding (default false). */
  motion?: boolean;
  icon?: {
    start?: JSX.Element;
    end?: JSX.Element;
  };
}

export interface SplitterClassNames {
  root?: string;
  panel?: string;
  dragger?:
    | string
    | {
        default?: string;
        active?: string;
      };
}

export interface SplitterStyles {
  root?: JSX.CSSProperties | string;
  panel?: JSX.CSSProperties | string;
  dragger?: {
    default?: JSX.CSSProperties | string;
    active?: JSX.CSSProperties | string;
  };
}

export type SplitterSemanticValue<T> = T | ((info: { props: SplitterProps }) => T);

export interface SplitterProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  rootClassName?: string;
  classNames?: SplitterSemanticValue<SplitterClassNames>;
  styles?: SplitterSemanticValue<SplitterStyles>;
  /** Collapse configuration. Set `motion: true` to animate flex-basis changes. */
  collapsible?: boolean | SplitterCollapsibleConfig;
  /** @deprecated Use `orientation` instead. */
  layout?: Orientation;
  orientation?: Orientation;
  vertical?: boolean;
  destroyOnHidden?: boolean;
  draggerIcon?: JSX.Element;
  /** @deprecated Use `collapsible.icon` instead. */
  collapsibleIcon?: {
    start?: JSX.Element;
    end?: JSX.Element;
  };
  onDraggerDoubleClick?: (index: number) => void;
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  /** Show a preview bar while dragging and only commit sizes on release. */
  lazy?: boolean;
  children?: JSX.Element;
  ref?:
    | ((el: HTMLDivElement) => void)
    | {
        nativeElement?: HTMLDivElement | null;
      };
}

export interface PanelProps {
  class?: string;
  style?: JSX.CSSProperties | string;
  min?: number | string;
  max?: number | string;
  size?: number | string;
  collapsible?: boolean | PanelCollapsibleConfig;
  resizable?: boolean;
  defaultSize?: number | string;
  destroyOnHidden?: boolean;
  children?: JSX.Element;
}

export interface PanelCollapsibleResolved {
  start: boolean;
  end: boolean;
  showCollapsibleIcon: ShowCollapsibleIconMode;
}

export interface InternalNormalizedPanel {
  props: PanelProps;
  collapsible: PanelCollapsibleResolved;
  className?: string;
  style?: JSX.CSSProperties | string;
  resizable: boolean;
  min?: number | string;
  max?: number | string;
  size?: number | string;
  defaultSize?: number | string;
  destroyOnHidden?: boolean;
}

export interface ResizableInfo {
  resizable: boolean;
  startCollapsible: boolean;
  endCollapsible: boolean;
  showStartCollapsibleIcon: ShowCollapsibleIconMode;
  showEndCollapsibleIcon: ShowCollapsibleIconMode;
}
