import { createSignal, type Accessor } from 'solid-js';

export interface ControllableProps<T> {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T, ...args: any[]) => void;
}

export type SetControllable<T> = (next: T, ...args: any[]) => void;

/**
 * Solid 2 controllable state helper.
 * - Controlled when `value` prop is not undefined.
 * - Uncontrolled otherwise, seeded from `defaultValue`.
 * - Returns `[accessor, setter]`; read the accessor inside JSX/memos/effects.
 *
 * Note: because Solid 2 signal writes flush asynchronously, reading immediately
 * after calling the setter in the same synchronous stack still yields the old
 * value. Use `flush()` when synchronous visibility is required.
 */
export function createControllable<T>(
  props: ControllableProps<T>,
  fallback?: T,
): [Accessor<T>, SetControllable<T>] {
  const [internal, setInternal] = createSignal<T>();

  const value: Accessor<T> = () => {
    if (props.value !== undefined) return props.value;
    const current = internal();
    if (current !== undefined) return current;
    if (props.defaultValue !== undefined) return props.defaultValue;
    return fallback as T;
  };

  const setValue: SetControllable<T> = (next, ...args) => {
    if (props.value === undefined) {
      setInternal(() => next);
    }
    props.onChange?.(next, ...args);
  };

  return [value, setValue];
}
