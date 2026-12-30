import { children as resolveChildren, createMemo, createSignal, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { FastColor } from '@ant-design/fast-color';
import { createControllable } from '@antd-solid/foundation';
import { CloseOutlined } from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isPresetColor, isPresetStatusColor } from '../_util/color';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn from './style';

export type TagVariant = 'filled' | 'solid' | 'outlined';

export interface TagClassNames {
  root?: string;
  icon?: string;
  content?: string;
  close?: string;
}

export interface TagStyles {
  root?: JSX.CSSProperties | string;
  icon?: JSX.CSSProperties | string;
  content?: JSX.CSSProperties | string;
  close?: JSX.CSSProperties | string;
}

export type TagSemanticValue<T> = T | ((info: { props: TagProps }) => T);

export interface TagProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: TagSemanticValue<TagClassNames>;
  styles?: TagSemanticValue<TagStyles>;
  children?: JSX.Element;
  icon?: JSX.Element;
  /** Preset color, status color, custom CSS color or `<preset>-inverse` (legacy). */
  color?: string;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  variant?: TagVariant;
  closable?: boolean;
  closeIcon?: JSX.Element;
  onClose?: (event: MouseEvent) => void;
  disabled?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  id?: string;
  title?: string;
  onClick?: (event: MouseEvent) => void;
  /** Accessible label forwarded to the root. */
  'aria-label'?: string;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Tag', styleFn as (token: StyleToken) => any, {
  prefixName: 'tag',
});

function resolveVariantAndColor(props: TagProps) {
  const isInverse = !!props.color && props.color.endsWith('-inverse');
  let variant: TagVariant;
  if (props.variant) variant = props.variant;
  else if (isInverse) variant = 'solid';
  else if (props.bordered === false) variant = 'filled';
  else variant = 'filled';

  let color = isInverse ? props.color!.slice(0, -'-inverse'.length) : props.color;
  if (color === undefined && variant === 'solid') color = 'default';

  const isPreset = isPresetColor(color);
  const isStatus = isPresetStatusColor(color);

  const customStyle: JSX.CSSProperties = {};
  if (!isPreset && !isStatus && color) {
    if (variant === 'solid') {
      customStyle['background-color'] = props.color ?? color;
    } else {
      try {
        const hsl = new FastColor(color).toHsl();
        hsl.l = 0.95;
        customStyle['background-color'] = new FastColor(hsl).toHexString();
        customStyle.color = color;
        if (variant === 'outlined') customStyle['border-color'] = color;
      } catch {
        customStyle.color = color;
      }
    }
  }

  return { variant, color, isPreset, isStatus, customStyle };
}

function TagImpl(props: TagProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const [visible, setVisible] = createSignal(true);

  const colorInfo = createMemo(() => resolveVariantAndColor(props));
  const isInternalColor = () => colorInfo().isPreset || colorInfo().isStatus;
  const disabled = () => !!props.disabled;

  const resolveSemantic = <T,>(value: TagSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: TagProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const showClose = () =>
    props.closable !== false &&
    (props.closable === true || props.onClose !== undefined || props.closeIcon !== undefined);

  const rootStyle = () => {
    const base = disabled() ? {} : colorInfo().customStyle;
    return mergeStyles(sty().root, base, props.style);
  };

  const tagClass = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-${colorInfo().variant}`,
    isInternalColor() && `${prefixCls()}-${colorInfo().color}`,
    !visible() && `${prefixCls()}-hidden`,
    disabled() && `${prefixCls()}-disabled`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    props.class,
    props.rootClassName,
    cn().root,
  ];

  const triggerClose = (event: MouseEvent) => {
    if (disabled()) return;
    event.stopPropagation();
    props.onClose?.(event);
    if (event.defaultPrevented) return;
    if (props.href) event.preventDefault();
    setVisible(false);
  };

  const handleCloseKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) (event.currentTarget as HTMLElement).click();
    }
  };

  const resolvedChildren = resolveChildren(() => props.children);

  const renderContent = () => {
    const hasIcon = props.icon !== undefined && props.icon !== null && props.icon !== false;
    if (hasIcon) {
      return (
        <>
          <span
            class={[`${prefixCls()}-icon`, cn().icon]}
            style={sty().icon}
          >
            {props.icon}
          </span>
          <Show when={resolvedChildren()}>
            <span class={cn().content} style={sty().content}>
              {resolvedChildren()}
            </span>
          </Show>
        </>
      );
    }
    return resolvedChildren();
  };

  const content = (
    <>
      {renderContent()}
      <Show when={showClose()}>
        <span
          role="button"
          tabindex={disabled() ? -1 : 0}
          aria-disabled={disabled() ? "true" : undefined}
          class={[`${prefixCls()}-close-icon`, cn().close]}
          style={sty().close}
          onClick={triggerClose}
          onKeyDown={handleCloseKeyDown}
        >
          {props.closeIcon ?? <CloseOutlined />}
        </span>
      </Show>
    </>
  );

  return (
    <Dynamic
      component={props.href ? 'a' : 'span'}
      ref={(el: HTMLElement) => props.ref?.(el)}
      id={props.id}
      title={props.title}
      aria-label={props['aria-label']}
      class={tagClass()}
      style={rootStyle()}
      href={disabled() ? undefined : props.href}
      target={props.target}
      rel={props.rel}
      aria-disabled={props.href && disabled() ? "true" : undefined}
      onClick={(event: MouseEvent) => {
        if (!disabled()) props.onClick?.(event);
      }}
    >
      {content}
    </Dynamic>
  );
}

/* ----------------------------- CheckableTag ----------------------------- */

export interface CheckableTagProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  checked?: boolean;
  children?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  onClick?: (event: MouseEvent) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export function CheckableTag(props: CheckableTagProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const handleClick = (event: MouseEvent) => {
    if (props.disabled) return;
    props.onChange?.(!props.checked);
    props.onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || props.disabled) return;
    if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) props.onChange?.(!props.checked);
    }
  };

  return (
    <span
      ref={(el) => props.ref?.(el)}
      id={props.id}
      role="checkbox"
      aria-checked={props.checked ? 'true' : 'false'}
      aria-disabled={props.disabled ? 'true' : undefined}
      tabindex={props.disabled ? -1 : 0}
      class={[
        prefixCls(),
        hashId(),
        `${prefixCls()}-checkable`,
        props.checked && `${prefixCls()}-checkable-checked`,
        props.disabled && `${prefixCls()}-checkable-disabled`,
        props.class,
      ]}
      style={mergeStyles(props.style)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {props.icon}
      <span>{props.children}</span>
    </span>
  );
}

/* -------------------------- CheckableTagGroup --------------------------- */

export interface CheckableTagOption {
  value: any;
  label?: JSX.Element;
  className?: string;
  style?: JSX.CSSProperties | string;
  disabled?: boolean;
}

export type CheckableTagGroupClassNames = {
  root?: string;
  item?: string;
};

export type CheckableTagGroupStyles = {
  root?: JSX.CSSProperties | string;
  item?: JSX.CSSProperties | string;
};

export interface CheckableTagGroupProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: CheckableTagGroupClassNames;
  styles?: CheckableTagGroupStyles;
  id?: string;
  disabled?: boolean;
  options?: Array<any | CheckableTagOption>;
  value?: any;
  defaultValue?: any;
  onChange?: (value: any) => void;
  multiple?: boolean;
}

export function CheckableTagGroup(props: CheckableTagGroupProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const parsedOptions = createMemo<CheckableTagOption[]>(() => {
    if (!Array.isArray(props.options)) return [];
    return props.options.map((option) =>
      option !== null && typeof option === 'object'
        ? (option as CheckableTagOption)
        : { value: option, label: option },
    );
  });

  const [value, setValue] = createControllable<any>({
    get value() {
      return props.value;
    },
    get defaultValue() {
      return props.defaultValue;
    },
    onChange: (next) => props.onChange?.(next),
  });

  const valueList = () => {
    const current = value();
    if (Array.isArray(current)) return current;
    if (current !== null && current !== undefined) return [current];
    return [];
  };

  const handleChange = (checked: boolean, option: CheckableTagOption) => {
    let next: any;
    if (props.multiple) {
      next = checked
        ? [...valueList(), option.value]
        : valueList().filter((item) => item !== option.value);
    } else {
      next = checked ? option.value : null;
    }
    setValue(next);
  };

  const groupCls = () => `${prefixCls()}-checkable-group`;

  return (
    <div
      id={props.id}
      class={[
        groupCls(),
        hashId(),
        props.disabled && `${groupCls()}-disabled`,
        config.direction === 'rtl' && `${groupCls()}-rtl`,
        props.class,
        props.rootClassName,
        props.classNames?.root,
      ]}
      style={mergeStyles(props.styles?.root, props.style)}
    >
      <For each={parsedOptions()}>
        {(option) => (
          <CheckableTag
            prefixCls={props.prefixCls}
            class={[`${groupCls()}-item`, props.classNames?.item, option.className].filter(Boolean).join(' ')}
            style={mergeStyles(props.styles?.item, option.style)}
            checked={
              !!props.multiple
                ? valueList().includes(option.value)
                : valueList()[0] === option.value
            }
            disabled={props.disabled || option.disabled}
            onChange={(checked) => handleChange(checked, option)}
          >
            {option.label ?? option.value}
          </CheckableTag>
        )}
      </For>
    </div>
  );
}

export type TagComponent = ((props: TagProps) => JSX.Element) & {
  CheckableTag: typeof CheckableTag;
  CheckableTagGroup: typeof CheckableTagGroup;
};

export const Tag = Object.assign(TagImpl, {
  CheckableTag,
  CheckableTagGroup,
}) as TagComponent;

export default Tag;
