import { describe, expect, it, vi } from 'vitest';
import { flush } from 'solid-js';
import { fireEvent, render } from '@solidjs/testing-library';
import { createControllable } from '../index';

describe('createControllable', () => {
  it('works uncontrolled with defaultValue and emits extra arguments', () => {
    const onChange = vi.fn();
    function Probe() {
      const [value, setValue] = createControllable<string>(
        { defaultValue: 'a', onChange },
        '',
      );
      return (
        <button onClick={() => setValue('b', 'extra')} data-value={value()}>
          {value()}
        </button>
      );
    }
    const { getByRole } = render(() => <Probe />);
    const btn = getByRole('button');
    expect(btn.textContent).toBe('a');
    fireEvent.click(btn);
    flush();
    expect(btn.textContent).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b', 'extra');
  });

  it('respects controlled value and still notifies onChange', () => {
    const onChange = vi.fn();
    function Probe() {
      const [value, setValue] = createControllable<string>(
        { value: 'fixed', onChange },
        '',
      );
      return (
        <button onClick={() => setValue('next')} data-value={value()}>
          {value()}
        </button>
      );
    }
    const { getByRole } = render(() => <Probe />);
    const btn = getByRole('button');
    fireEvent.click(btn);
    flush();
    expect(btn.textContent).toBe('fixed');
    expect(onChange).toHaveBeenCalledWith('next');
  });
});
