import type { JSX } from '@solidjs/web';
import type { AbstractNode, IconDefinition } from '@ant-design/icons-svg/es/types';

export interface IconProps {
  spin?: boolean;
  rotate?: number;
  color?: string;
  title?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  onClick?: (event: MouseEvent) => void;
  ref?: (el: SVGElement) => void;
  'aria-label'?: string;
}

function attrsToString(attrs: Record<string, string | number>): string {
  return Object.entries(attrs)
    .map(([key, value]) => `${key}="${String(value).replace(/"/g, '&quot;')}"`)
    .join(' ');
}

function nodeToString(node: AbstractNode): string {
  const attrs = node.attrs ? attrsToString(node.attrs as Record<string, string>) : '';
  const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`;
  if (!node.children || node.children.length === 0) {
    return `${open}/>`;
  }
  return `${open}>${node.children.map(nodeToString).join('')}</${node.tag}>`;
}

function renderDefinition(definition: IconDefinition): string {
  const node = typeof definition.icon === 'function' ? definition.icon('#1677ff', '#e6f4ff') : definition.icon;
  return node.children ? node.children.map(nodeToString).join('') : '';
}

/**
 * Create a Solid 2 icon component from an `@ant-design/icons-svg` definition.
 * Spin uses SVG SMIL animation so icons have no CSS side effects and work in SSR.
 */
export function createIcon(definition: IconDefinition) {
  const body = renderDefinition(definition);

  return function Icon(props: IconProps) {
    return (
      <span
        class={['anticon', `anticon-${definition.name}`, props.class]}
        style={
          typeof props.style === 'string'
            ? `display:inline-flex;align-items:center;justify-content:center;line-height:0;${props.style}`
            : {
                display: 'inline-flex',
                'align-items': 'center',
                'justify-content': 'center',
                'line-height': 0,
                ...(props.style ?? {}),
              }
        }
        onClick={(e) => props.onClick?.(e)}
        aria-label={props['aria-label']}
        title={props.title}
      >
        <svg
          ref={(el) => props.ref?.(el)}
          viewBox="0 0 1024 1024"
          width="1em"
          height="1em"
          fill={props.color ?? 'currentColor'}
          aria-hidden={props.title ? undefined : 'true'}
          role={props.title ? 'img' : undefined}
          style={{
            display: 'inline-block',
            ...(props.rotate ? { transform: `rotate(${props.rotate}deg)` } : {}),
          }}
          innerHTML={
            props.spin
              ? `<g><animateTransform attributeName="transform" type="rotate" from="0 512 512" to="360 512 512" dur="1s" repeatCount="indefinite"/>${body}</g>`
              : body
          }
        />
      </span>
    );
  };
}
