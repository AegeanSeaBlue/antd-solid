import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { createControllable } from '@antd-solid/foundation';
import { CloseCircleFilled } from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { useConfig } from '../theme/context';
import { useLocale } from '../locale/useLocale';
import styleFn from './style';

export type InputSize = 'large' | 'middle' | 'small';
export type InputStatus = 'error' | 'warning';
export type InputVariant = 'outlined' | 'borderless' | 'filled' | 'underlined';

export interface InputProps {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string, event?: Event) => void;
  onInput?: (event: InputEvent) => void;
  onPressEnter?: (event: KeyboardEvent) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  allowClear?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  size?: InputSize;
  status?: InputStatus;
  variant?: InputVariant;
  prefixCls?: string;
  type?: string;
  id?: string;
  name?: string;
  autocomplete?: string;
  maxLength?: number;
  minLength?: number;
  showCount?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
  ariaLabel?: string;
  ref?: (el: HTMLInputElement) => void;
}

const useStyle = genStyleHooks('Input', styleFn as (token: StyleToken) => any, {
  prefixName: 'input',
});

export function Input(props: InputProps) {
  const config = useConfig();
  const locale = useLocale('Input', { clear: 'Clear' });
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const [value, setValue] = createControllable<string>(
    {
      get value() {
        return props.value === undefined ? undefined : String(props.value);
      },
      get defaultValue() {
        return props.defaultValue === undefined ? undefined : String(props.defaultValue);
      },
      onChange: (next, event) => props.onChange?.(next, event as Event | undefined),
    },
    '',
  );

  const size = () => props.size ?? config.componentSize ?? 'middle';
  const variant = () => props.variant ?? 'outlined';
  const disabled = () => !!props.disabled;
  const hasAffix = () =>
    props.prefix !== undefined ||
    props.suffix !== undefined ||
    props.allowClear ||
    props.showCount;

  const inputClasses = () => [
    hashId(),
    prefixCls(),
    size() !== 'middle' && `${prefixCls()}-${size() === 'large' ? 'lg' : 'sm'}`,
    variant() !== 'outlined' && `${prefixCls()}-${variant()}`,
    props.status && `${prefixCls()}-status-${props.status}`,
    disabled() && `${prefixCls()}-disabled`,
    props.class,
  ];

  const wrapperClasses = () => [
    hashId(),
    `${prefixCls()}-affix-wrapper`,
    size() !== 'middle' && `${prefixCls()}-${size() === 'large' ? 'lg' : 'sm'}`,
    variant() !== 'outlined' && `${prefixCls()}-${variant()}`,
    props.status && `${prefixCls()}-status-${props.status}`,
    disabled() && `${prefixCls()}-disabled`,
    props.class,
  ];

  const handleInput = (event: InputEvent & { currentTarget: HTMLInputElement }) => {
    props.onInput?.(event);
    setValue(event.currentTarget.value, event);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    props.onKeyDown?.(event);
    if (event.key === 'Enter') props.onPressEnter?.(event);
  };

  const handleClear = (event: MouseEvent) => {
    event.stopPropagation();
    setValue('', event);
  };

  const showClear = () => props.allowClear && !disabled() && !props.readOnly && value() !== '';

  const countNode = () => {
    if (!props.showCount) return null;
    const length = value().length;
    return props.maxLength !== undefined ? `${length} / ${props.maxLength}` : String(length);
  };

  const content = () => (
    <>
      <Show when={props.prefix !== undefined}>
        <span class={`${prefixCls()}-prefix`}>{props.prefix}</span>
      </Show>
      <input
        ref={(el) => props.ref?.(el)}
        class={hasAffix() ? [hashId(), prefixCls()] : inputClasses()}
        style={hasAffix() ? undefined : props.style}
        value={value()}
        type={props.type ?? 'text'}
        id={props.id}
        name={props.name}
        autocomplete={props.autocomplete}
        placeholder={props.placeholder}
        disabled={disabled()}
        readonly={props.readOnly}
        maxlength={props.maxLength}
        minlength={props.minLength}
        aria-label={props.ariaLabel}
        aria-invalid={props.status === 'error' ? 'true' : undefined}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={(e) => props.onFocus?.(e)}
        onBlur={(e) => props.onBlur?.(e)}
      />
      <Show when={showClear()}>
        <span
          class={`${prefixCls()}-clear-icon`}
          role="button"
          tabindex={-1}
          aria-label={locale().clear}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
        >
          <CloseCircleFilled />
        </span>
      </Show>
      <Show when={props.suffix !== undefined || props.showCount}>
        <span class={`${prefixCls()}-suffix`}>
          {props.suffix}
          <Show when={props.showCount}>
            <span class={`${prefixCls()}-show-count`}>{countNode()}</span>
          </Show>
        </span>
      </Show>
    </>
  );

  const inputWithAffix = () => (
    <span class={wrapperClasses()} style={props.style} onClick={(e) => {
      // Click on wrapper focuses the inner input unless clicking a control.
      const target = e.target as HTMLElement;
      if (target.tagName !== 'INPUT' && !target.closest(`.${prefixCls()}-clear-icon`)) {
        (e.currentTarget as HTMLElement).querySelector('input')?.focus();
      }
    }}>
      {content()}
    </span>
  );

  return (
    <Show
      when={props.addonBefore !== undefined || props.addonAfter !== undefined}
      fallback={hasAffix() ? inputWithAffix() : (
        <input
          ref={(el) => props.ref?.(el)}
          class={inputClasses()}
          style={props.style}
          value={value()}
          type={props.type ?? 'text'}
          id={props.id}
          name={props.name}
          autocomplete={props.autocomplete}
          placeholder={props.placeholder}
          disabled={disabled()}
          readonly={props.readOnly}
          maxlength={props.maxLength}
          minlength={props.minLength}
          aria-label={props.ariaLabel}
          aria-invalid={props.status === 'error' ? 'true' : undefined}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={(e) => props.onFocus?.(e)}
          onBlur={(e) => props.onBlur?.(e)}
        />
      )}
    >
      <span class={[hashId(), `${prefixCls()}-group-wrapper`, props.class]} style={props.style}>
        <span class={`${prefixCls()}-group`}>
          <Show when={props.addonBefore !== undefined}>
            <span class={`${prefixCls()}-addon`}>{props.addonBefore}</span>
          </Show>
          {hasAffix() ? inputWithAffix() : (
            <input
              ref={(el) => props.ref?.(el)}
              class={[hashId(), prefixCls(), size() !== 'middle' && `${prefixCls()}-${size() === 'large' ? 'lg' : 'sm'}`]}
              value={value()}
              type={props.type ?? 'text'}
              id={props.id}
              name={props.name}
              autocomplete={props.autocomplete}
              placeholder={props.placeholder}
              disabled={disabled()}
              readonly={props.readOnly}
              maxlength={props.maxLength}
              minlength={props.minLength}
              aria-label={props.ariaLabel}
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={(e) => props.onFocus?.(e)}
              onBlur={(e) => props.onBlur?.(e)}
            />
          )}
          <Show when={props.addonAfter !== undefined}>
            <span class={`${prefixCls()}-addon`}>{props.addonAfter}</span>
          </Show>
        </span>
      </span>
    </Show>
  );
}

export interface TextAreaProps {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string, event?: Event) => void;
  onInput?: (event: InputEvent) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number;
  prefixCls?: string;
  prefix?: JSX.Element;
  showCount?: boolean;
  maxLength?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  class?: string;
  style?: JSX.CSSProperties | string;
  ref?: (el: HTMLTextAreaElement) => void;
}

export function TextArea(props: TextAreaProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const [value, setValue] = createControllable<string>(
    {
      get value() {
        return props.value === undefined ? undefined : String(props.value);
      },
      get defaultValue() {
        return props.defaultValue === undefined ? undefined : String(props.defaultValue);
      },
      onChange: (next, event) => props.onChange?.(next, event as Event | undefined),
    },
    '',
  );

  const handleInput = (event: InputEvent & { currentTarget: HTMLTextAreaElement }) => {
    props.onInput?.(event);
    setValue(event.currentTarget.value, event);
    if (props.autoSize) {
      const el = event.currentTarget;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  return (
    <span
      class={[hashId(), `${prefixCls()}-affix-wrapper`, `${prefixCls()}-textarea-affix-wrapper`, props.class]}
      style={props.style}
    >
      <textarea
        ref={(el) => props.ref?.(el)}
        class={[hashId(), prefixCls()]}
        value={value()}
        rows={props.rows ?? 2}
        placeholder={props.placeholder}
        disabled={props.disabled}
        readonly={props.readOnly}
        maxlength={props.maxLength}
        onInput={handleInput}
        style={props.autoSize ? { resize: 'none', overflow: 'hidden' } : undefined}
      />
      <Show when={props.showCount}>
        <span class={`${prefixCls()}-suffix`}>
          <span class={`${prefixCls()}-show-count`}>
            {props.maxLength !== undefined ? `${value().length} / ${props.maxLength}` : value().length}
          </span>
        </span>
      </Show>
    </span>
  );
}

export default Input;
