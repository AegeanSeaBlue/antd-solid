import type { JSX } from '@solidjs/web';
import type { PanelProps } from './interface';

export const SPLITTER_PANEL_MARKER = '__ANTD_SOLID_SPLITTER_PANEL__';

export interface PanelDescriptor {
  [SPLITTER_PANEL_MARKER]: true;
  props: PanelProps;
}

/**
 * Declarative panel marker consumed by `<Splitter>`.
 * In Solid children are evaluated eagerly; returning a descriptor lets the
 * parent read panel props reactively without React's element introspection.
 */
export function Panel(props: PanelProps): JSX.Element {
  return {
    [SPLITTER_PANEL_MARKER]: true,
    props,
  } as unknown as JSX.Element;
}

export function isPanelDescriptor(node: unknown): node is PanelDescriptor {
  return (
    !!node &&
    typeof node === 'object' &&
    (node as PanelDescriptor)[SPLITTER_PANEL_MARKER] === true
  );
}

export default Panel;
