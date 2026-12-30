import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { StyleProvider, createCache, extractStyle } from '@antd-solid/cssinjs';
import { Button } from '../Button';
import { ConfigProvider } from '../../theme/context';
import { darkAlgorithm } from '../../theme/algorithm';
import type { WaveEffectInfo } from '../../theme/interface';

describe('Button', () => {
  it('renders antd v6 compatible classes and text', () => {
    const { getByRole } = render(() => <Button type="primary">Hello</Button>);
    const btn = getByRole('button');
    expect(btn.textContent).toBe('Hello');
    expect(btn.className).toContain('ant-btn');
    expect(btn.className).toContain('ant-btn-color-primary');
    expect(btn.className).toContain('ant-btn-variant-solid');
    expect(btn.className).toMatch(/css-/);
  });

  it('inserts a space between two Chinese characters by default and can be disabled', () => {
    const { container } = render(() => (
      <div>
        <Button id="cn-default">确定</Button>
        <Button id="cn-off" autoInsertSpace={false}>
          确定
        </Button>
        <Button id="cn-text" type="text">
          确定
        </Button>
        <Button id="cn-icon" icon={<span>I</span>}>
          确定
        </Button>
        <Button id="mixed" icon={<span>I</span>}>
          {'A'}
          {0}
        </Button>
      </div>
    ));
    expect(container.querySelector('#cn-default span')?.textContent).toBe('确 定');
    expect(container.querySelector('#cn-off span')?.textContent).toBe('确定');
    expect(container.querySelector('#cn-text span')?.textContent).toBe('确定');
    expect(container.querySelector('#cn-icon > span:last-child')?.textContent).toBe('确定');
    expect(container.querySelector('#mixed')?.innerHTML).toContain('<span>A0</span>');
  });

  it('supports color / variant / shape props with antd v6 class names', () => {
    const { container } = render(() => (
      <div>
        <Button id="round" color="danger" variant="filled" shape="round" block>
          Danger
        </Button>
        <Button id="circle" type="primary" shape="circle" icon={<span>I</span>} />
        <Button id="square" shape="square">
          Square
        </Button>
        <Button id="ghost-solid" type="primary" ghost>
          Ghost
        </Button>
        <Button id="ghost-text" type="text" ghost>
          GhostText
        </Button>
      </div>
    ));
    const round = container.querySelector('#round')!;
    expect(round.className).toContain('ant-btn-color-dangerous');
    expect(round.className).toContain('ant-btn-variant-filled');
    expect(round.className).toContain('ant-btn-round');
    expect(round.className).not.toContain('ant-btn-shape-round');
    expect(round.className).toContain('ant-btn-block');

    const circle = container.querySelector('#circle')!;
    expect(circle.className).toContain('ant-btn-circle');
    expect(circle.className).toContain('ant-btn-icon-only');
    expect(circle.className).not.toContain('ant-btn-shape-circle');

    const square = container.querySelector('#square')!;
    expect(square.className).not.toMatch(/ant-btn-(shape-)?square/);

    const ghostSolid = container.querySelector('#ghost-solid')!;
    expect(ghostSolid.className).toContain('ant-btn-variant-outlined');
    expect(ghostSolid.className).toContain('ant-btn-background-ghost');

    const ghostText = container.querySelector('#ghost-text')!;
    expect(ghostText.className).not.toContain('ant-btn-background-ghost');
  });

  it('supports icon placement, plain numbers, and text wrapping', () => {
    const { container } = render(() => (
      <div>
        <Button id="end" icon={<i class="ico">I</i>} iconPlacement="end">
          End
        </Button>
        <Button id="position" icon={<i class="ico">I</i>} iconPosition="end">
          Position
        </Button>
        <Button id="num">{42}</Button>
        <Button id="num-icon" icon={<i class="ico">I</i>}>
          {0}
        </Button>
      </div>
    ));
    const end = container.querySelector('#end')!;
    expect(end.className).toContain('ant-btn-icon-end');
    expect(end.firstElementChild?.className).toBe('ant-btn-icon');
    expect(end.lastElementChild?.textContent).toBe('End');

    const position = container.querySelector('#position')!;
    expect(position.className).toContain('ant-btn-icon-end');

    expect(container.querySelector('#num')?.innerHTML).toBe('42');
    const numIcon = container.querySelector('#num-icon')!;
    expect(numIcon.textContent).toBe('I0');
    expect(numIcon.className).not.toContain('ant-btn-icon-only');
  });

  it('supports click, loading, loading options, and disabled states', async () => {
    const onClick = vi.fn();
    const { container, getByRole } = render(() => (
      <div>
        <Button id="loading" onClick={onClick} loading icon={<i class="ico">I</i>}>
          Save
        </Button>
        <Button
          id="custom-loading"
          loading={{ icon: <i class="custom-loading">L</i> }}
        >
          Custom
        </Button>
        <Button id="disabled" disabled onClick={onClick}>
          Disabled
        </Button>
      </div>
    ));
    const loadingBtn = container.querySelector('#loading')!;
    expect(loadingBtn.className).toContain('ant-btn-loading');
    expect(loadingBtn.querySelector('.ant-btn-loading-icon')).toBeTruthy();
    expect(loadingBtn.querySelector('.ico')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();

    const customLoading = container.querySelector('#custom-loading')!;
    expect(customLoading.querySelector('.custom-loading')).toBeTruthy();
    expect(customLoading.querySelector('.ant-btn-loading-icon')).toBeNull();

    fireEvent.click(container.querySelector('#disabled')!);
    expect(onClick).not.toHaveBeenCalled();

    const [loading, setLoading] = createSignal<boolean | { delay: number }>({
      delay: 25,
    });
    const delayed = render(() => (
      <Button id="delayed" loading={loading()}>
        Delayed
      </Button>
    ));
    const delayedBtn = delayed.container.querySelector('#delayed')!;
    expect(delayedBtn.className).not.toContain('ant-btn-loading');
    setLoading(true);
    flush();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(delayed.container.querySelector('#delayed')!.className).toContain(
      'ant-btn-loading',
    );
    setLoading(false);
    flush();
    expect(delayed.container.querySelector('#delayed')!.className).not.toContain(
      'ant-btn-loading',
    );
  });

  it('handles anchors and disabled anchors like antd', () => {
    const { container } = render(() => (
      <div>
        <Button id="anchor" href="https://example.com" target="_blank" rel="noreferrer">
          打开链接
        </Button>
        <Button id="anchor-disabled" href="https://example.com" disabled>
          禁用链接
        </Button>
      </div>
    ));
    const anchor = container.querySelector('#anchor')!;
    expect(anchor.tagName).toBe('A');
    expect(anchor.getAttribute('href')).toBe('https://example.com');
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noreferrer');
    expect(anchor.getAttribute('tabindex')).toBe('0');
    expect(anchor.getAttribute('aria-disabled')).toBe('false');
    expect(anchor.className).not.toContain('ant-btn-disabled');

    const disabled = container.querySelector('#anchor-disabled')!;
    expect(disabled.tagName).toBe('A');
    expect(disabled.hasAttribute('href')).toBe(false);
    expect(disabled.getAttribute('tabindex')).toBe('-1');
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(disabled.className).toContain('ant-btn-disabled');
  });

  it('renders the Wave ripple on click and respects disabled/loading/text/link buttons', () => {
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <div>
          <Button id="wave-default">Default</Button>
          <Button id="wave-primary" type="primary">
            Primary
          </Button>
          <Button id="wave-disabled" disabled>
            Disabled
          </Button>
          <Button id="wave-loading" loading>
            Loading
          </Button>
          <Button id="wave-text" type="text">
            Text
          </Button>
          <Button id="wave-link" type="link">
            Link
          </Button>
          <Button id="wave-anchor" href="#x">
            Anchor
          </Button>
        </div>
      </StyleProvider>
    ));

    const primary = container.querySelector('#wave-primary')!;
    fireEvent.click(primary);
    const wave = primary.querySelector('.ant-wave')!;
    expect(wave).toBeTruthy();
    expect(wave.className).toContain('wave-motion-appear');
    expect(wave.className).toMatch(/css-/);

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-wave');
    expect(css).toContain('wave-motion-appear');

    for (const id of [
      'wave-disabled',
      'wave-loading',
      'wave-text',
      'wave-link',
      'wave-anchor',
    ]) {
      const el = container.querySelector(`#${id}`)!;
      fireEvent.click(el);
      expect(el.querySelector('.ant-wave'), id).toBeNull();
    }
  });

  it('supports ConfigProvider wave config and custom showEffect', () => {
    const calls: Array<{ target: HTMLElement; info: WaveEffectInfo }> = [];
    const showEffect = (target: HTMLElement, info: WaveEffectInfo) => {
      calls.push({ target, info });
    };
    const { container } = render(() => (
      <ConfigProvider wave={{ showEffect }}>
        <div>
          <Button id="custom-wave" type="primary">
            Custom
          </Button>
          <ConfigProvider wave={{ disabled: true }}>
            <Button id="disabled-wave" type="primary">
              DisabledWave
            </Button>
          </ConfigProvider>
          <ConfigProvider wave={{ triggerType: 'mousedown' }}>
            <Button id="down-wave" type="primary">
              Down
            </Button>
          </ConfigProvider>
        </div>
      </ConfigProvider>
    ));

    const custom = container.querySelector('#custom-wave')!;
    fireEvent.click(custom);
    expect(calls).toHaveLength(1);
    expect(calls[0].target).toBe(custom);
    expect(calls[0].info.component).toBe('Button');
    expect(calls[0].info.className).toContain('ant-wave');
    expect(calls[0].info.hashId).toMatch(/^css-/);
    expect(calls[0].info.rootPrefixCls).toBe('ant');

    fireEvent.click(container.querySelector('#disabled-wave')!);
    expect(calls).toHaveLength(1);

    const down = container.querySelector('#down-wave')!;
    fireEvent.click(down);
    expect(calls).toHaveLength(1);
    fireEvent.mouseDown(down);
    expect(calls).toHaveLength(2);
    expect(calls[1].target).toBe(down);
  });

  it('reacts to theme token changes and injects CSS', () => {
    const [primary, setPrimary] = createSignal('#1677ff');
    const cache = createCache();
    const { getByRole } = render(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ token: { colorPrimary: primary() } }}>
          <Button type="primary">Themed</Button>
        </ConfigProvider>
      </StyleProvider>
    ));
    const firstClass = getByRole('button').className;
    const firstCss = extractStyle(cache, true);
    expect(firstCss).toContain('#1677ff');

    setPrimary('#ff0000');
    flush();
    const secondClass = getByRole('button').className;
    expect(secondClass).not.toBe(firstClass);
    expect(extractStyle(cache, true)).toContain('#ff0000');
  });

  it('supports dark algorithm via ConfigProvider', () => {
    const cache = createCache();
    const { getByRole } = render(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ algorithm: darkAlgorithm }}>
          <Button>Dark</Button>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(getByRole('button').className).toMatch(/css-/);
    expect(extractStyle(cache, true)).toContain('#141414');
  });

  it('emits antd-compatible button and wave CSS', () => {
    const cache = createCache();
    render(() => (
      <StyleProvider cache={cache}>
        <Button type="primary" icon={<span>I</span>} shape="round">
          Primary
        </Button>
      </StyleProvider>
    ));
    const css = extractStyle(cache, true);
    expect(css).toContain('--ant-btn-color-base:#1677ff');
    expect(css).toContain('--ant-btn-border-width:1px');
    expect(css).toContain('box-sizing:border-box');
    expect(css).toContain('font-family:');
    expect(css).toContain('flex-direction:row-reverse');
    expect(css).toContain('.ant-btn.ant-btn-icon-only');
    expect(css).toContain('min-width:32px');
    expect(css).toContain('.ant-wave');
  });
});
