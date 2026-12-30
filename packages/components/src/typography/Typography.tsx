import { children, createSignal, onSettled, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { CheckOutlined, CopyOutlined, EditOutlined } from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles } from '../_util/style';
import { useLocale } from '../locale/useLocale';
import styleFn from './style';

export type TypographyType = 'secondary' | 'success' | 'warning' | 'danger';
export type TitleLevel = 1 | 2 | 3 | 4 | 5;
export type EllipsisConfig = boolean | { rows?: number };

export interface EditableConfig {
  editing?: boolean;
  maxLength?: number;
  onStart?: () => void;
  onChange?: (text: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
}

export interface TypographyBaseProps {
  type?: TypographyType;
  strong?: boolean;
  italic?: boolean;
  underline?: boolean;
  delete?: boolean;
  code?: boolean;
  mark?: boolean;
  keyboard?: boolean;
  disabled?: boolean;
  ellipsis?: EllipsisConfig;
  copyable?: boolean | { text?: string };
  editable?: boolean | EditableConfig;
  component?: string | ((props: any) => JSX.Element);
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  title?: string;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export interface TitleProps extends TypographyBaseProps {
  level?: TitleLevel;
}

export type TextProps = TypographyBaseProps;

export type ParagraphProps = TypographyBaseProps;

export interface LinkProps extends TypographyBaseProps {
  href?: string;
  target?: string;
  rel?: string;
}

const useStyle = genStyleHooks('Typography', styleFn as (token: StyleToken) => any, {
  prefixName: 'typography',
});

type Variant = 'root' | 'title' | 'text' | 'paragraph' | 'link';

interface InternalTypographyProps extends TypographyBaseProps {
  variant: Variant;
  level?: TitleLevel;
  href?: string;
  target?: string;
  rel?: string;
}

function BaseTypography(props: InternalTypographyProps) {
  const locale = useLocale('Typography', {
    copy: 'Copy',
    copied: 'Copied',
    edit: 'Edit',
  });
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const resolved = children(() => props.children);

  const [copied, setCopied] = createSignal(false);
  const [editing, setEditing] = createSignal(
    () => typeof props.editable === 'object' && props.editable?.editing === true,
  );
  const [editValue, setEditValue] = createSignal('');

  let rootEl: HTMLElement | undefined;
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  onSettled(() => () => {
    if (copiedTimer !== undefined) {
      clearTimeout(copiedTimer);
      copiedTimer = undefined;
    }
  });

  const copyable = () => props.copyable !== undefined && props.copyable !== false;
  const editable = () => props.editable !== undefined && props.editable !== false;

  const textContent = () => {
    if (typeof props.copyable === 'object' && props.copyable.text !== undefined) {
      return props.copyable.text;
    }
    return rootEl?.textContent ?? '';
  };

  const handleCopy = async () => {
    const text = textContent();
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard API may be unavailable (SSR / insecure context).
    }
    setCopied(true);
    if (copiedTimer !== undefined) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copiedTimer = undefined;
      setCopied(false);
    }, 2000);
  };

  const startEdit = () => {
    if (typeof props.editable === 'object') props.editable.onStart?.();
    setEditValue(rootEl?.textContent ?? '');
    setEditing(true);
  };

  const finishEdit = (commit: boolean) => {
    const cfg = typeof props.editable === 'object' ? props.editable : {};
    if (commit) cfg.onChange?.(editValue());
    else cfg.onCancel?.();
    cfg.onEnd?.();
    setEditing(false);
  };

  const variantClass = () => {
    switch (props.variant) {
      case 'title':
        return [`${prefixCls()}-title`, `${prefixCls()}-${props.level ?? 1}`];
      case 'text':
        return [`${prefixCls()}-text`];
      case 'paragraph':
        return [`${prefixCls()}-paragraph`];
      case 'link':
        return [`${prefixCls()}-link`];
      default:
        return [];
    }
  };

  const classes = () => [
    hashId(),
    prefixCls(),
    variantClass(),
    props.type && `${prefixCls()}-${props.type}`,
    props.strong && `${prefixCls()}-strong`,
    props.italic && `${prefixCls()}-italic`,
    props.underline && `${prefixCls()}-underline`,
    props.delete && `${prefixCls()}-delete`,
    props.code && `${prefixCls()}-code`,
    props.mark && `${prefixCls()}-mark`,
    props.keyboard && `${prefixCls()}-keyboard`,
    props.disabled && `${prefixCls()}-disabled`,
    props.ellipsis && `${prefixCls()}-ellipsis`,
    typeof props.ellipsis === 'object' &&
      props.ellipsis.rows &&
      `${prefixCls()}-ellipsis-multiple-line`,
    props.class,
  ];

  const mergedStyle = (): JSX.CSSProperties | string | undefined => {
    const rows = typeof props.ellipsis === 'object' ? props.ellipsis.rows : undefined;
    if (!rows) return props.style;
    const lineClamp: JSX.CSSProperties = {
      display: '-webkit-box',
      '-webkit-box-orient': 'vertical',
      '-webkit-line-clamp': String(rows),
      overflow: 'hidden',
      'white-space': 'normal',
    };
    return mergeStyles(props.style, lineClamp);
  };

  const handleClick = (event: MouseEvent) => {
    if (props.variant === 'link' && props.disabled) event.preventDefault();
  };

  const component = () => {
    if (props.component) return props.component;
    switch (props.variant) {
      case 'title':
        return `h${props.level ?? 1}`;
      case 'text':
        return 'span';
      case 'paragraph':
        return 'div';
      case 'link':
        return 'a';
      default:
        return 'article';
    }
  };

  const content = () => {
    if (editing()) {
      const cfg = typeof props.editable === 'object' ? props.editable : {};
      return (
        <textarea
          class={`${prefixCls()}-edit-textarea`}
          autofocus
          maxlength={cfg.maxLength}
          value={editValue()}
          onInput={(e) => setEditValue(e.currentTarget.value)}
          onBlur={() => finishEdit(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              finishEdit(false);
            } else if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              finishEdit(true);
            }
          }}
        />
      );
    }
    return (
      <>
        {resolved()}
        <Show when={copyable()}>
          <button
            type="button"
            class={[`${prefixCls()}-copy`, copied() && `${prefixCls()}-copy-success`]}
            aria-label={copied() ? locale().copied : locale().copy}
            title={copied() ? locale().copied : locale().copy}
            onClick={handleCopy}
          >
            <Show when={copied()} fallback={<CopyOutlined />}>
              <CheckOutlined />
            </Show>
          </button>
        </Show>
        <Show when={editable() && !editing()}>
          <button
            type="button"
            class={`${prefixCls()}-edit`}
            aria-label={locale().edit}
            title={locale().edit}
            disabled={props.disabled}
            onClick={startEdit}
          >
            <EditOutlined />
          </button>
        </Show>
      </>
    );
  };

  return (
    <Dynamic
      component={component()}
      ref={(el: HTMLElement) => {
        rootEl = el;
        props.ref?.(el);
      }}
      class={classes()}
      style={mergedStyle()}
      title={props.title}
      id={props.id}
      aria-disabled={props.disabled ? 'true' : undefined}
      href={props.variant === 'link' && !props.disabled ? props.href : undefined}
      target={props.variant === 'link' ? props.target : undefined}
      rel={
        props.variant === 'link'
          ? (props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined))
          : undefined
      }
      onClick={handleClick}
    >
      {content()}
    </Dynamic>
  );
}

export function Typography(props: TypographyBaseProps) {
  return <BaseTypography variant="root" {...props} />;
}

export function Title(props: TitleProps) {
  return <BaseTypography variant="title" {...props} />;
}

export function Text(props: TextProps) {
  return <BaseTypography variant="text" {...props} />;
}

export function Paragraph(props: ParagraphProps) {
  return <BaseTypography variant="paragraph" {...props} />;
}

export function Link(props: LinkProps) {
  return <BaseTypography variant="link" {...props} />;
}

Typography.Title = Title;
Typography.Text = Text;
Typography.Paragraph = Paragraph;
Typography.Link = Link;

export default Typography;
