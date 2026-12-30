import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, fireEvent } from '@solidjs/testing-library';
import { createSignal, flush, Show } from 'solid-js';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
import { ConfigProvider, Masonry } from '../index';
import type { MasonryItemType } from '../index';

const originalRect = HTMLElement.prototype.getBoundingClientRect;

function mockItemHeights(heightByText: Record<string, number>) {
  HTMLElement.prototype.getBoundingClientRect = function () {
    const text = this.textContent?.trim() ?? '';
    const first = text.slice(0, 1);
    const height = heightByText[text] ?? heightByText[first] ?? heightByText[first.toUpperCase()] ?? 0;
    return {
      width: 100,
      height,
      top: 0,
      left: 0,
      right: 100,
      bottom: height,
      x: 0,
      y: 0,
      toJSON() {},
    } as DOMRect;
  };
}

let rafQueue: FrameRequestCallback[] = [];
const originalRaf = globalThis.requestAnimationFrame;
const originalCancelRaf = globalThis.cancelAnimationFrame;
function installRaf() {
  rafQueue = [];
  globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
    rafQueue.push(cb);
    return rafQueue.length;
  }) as any;
  globalThis.cancelAnimationFrame = (() => {}) as any;
}
function runRaf() {
  const queue = rafQueue;
  rafQueue = [];
  queue.forEach((cb) => cb(0));
  flush();
}

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  globalThis.requestAnimationFrame = originalRaf;
  globalThis.cancelAnimationFrame = originalCancelRaf;
  rafQueue = [];
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Masonry', () => {
  it('renders items and computes positions/height with gutter and columns', async () => {
    installRaf();
    mockItemHeights({ A: 100, B: 200, C: 50 });
    const onLayoutChange = vi.fn();
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <Masonry
          columns={2}
          gutter={[10, 20]}
          onLayoutChange={onLayoutChange}
          items={[
            { key: 'a', children: 'A' },
            { key: 'b', children: 'B' },
            { key: 'c', children: 'C' },
          ]}
        />
      </StyleProvider>
    ));
    flush();
    runRaf();
    flush();
    await Promise.resolve();
    flush();

    const root = container.querySelector('.ant-masonry') as HTMLElement;
    expect(root.style.height).toBe('200px');
    const items = container.querySelectorAll('.ant-masonry-item') as NodeListOf<HTMLElement>;
    expect(items.length).toBe(3);
    const varValue = 'calc((100% + 10px) / 2)';
    expect(items[0].style.getPropertyValue('--ant-masonry-item-width')).toBe(varValue);
    expect(items[0].style.getPropertyValue('inset-inline-start')).toBe(
      'calc(var(--ant-masonry-item-width) * 0)',
    );
    expect(items[0].style.width).toBe('calc(var(--ant-masonry-item-width) - 10px)');
    expect(items[0].style.top).toBe('0px');
    expect(items[1].style.top).toBe('0px');
    expect(items[1].style.getPropertyValue('inset-inline-start')).toBe(
      'calc(var(--ant-masonry-item-width) * 1)',
    );
    expect(items[2].style.top).toBe('120px');
    expect(items[2].style.getPropertyValue('inset-inline-start')).toBe(
      'calc(var(--ant-masonry-item-width) * 0)',
    );

    expect(onLayoutChange).toHaveBeenCalled();
    const latest = onLayoutChange.mock.calls.at(-1)![0] as any[];
    expect(latest.map((item) => [item.key, item.column])).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 0],
    ]);

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-masonry{');
    expect(css).toContain('.ant-masonry-item');
    expect(css).toContain('flex-direction:column');
    expect(css).toContain('ant-masonry-item-fade-appear');
    expect(css).toContain('ant-masonry-item-fade-leave');
  });

  it('supports reactive items, item.column override, itemRender and remove/leave handling', async () => {
    installRaf();
    mockItemHeights({ A: 100, B: 60, C: 80, R: 40 });
    const onLayoutChange = vi.fn();
    const [items, setItems] = createSignal<MasonryItemType[]>([
      { key: 'a' },
      { key: 'b' },
      { key: 'c', column: 1 },
    ]);
    const { container } = render(() => (
      <Masonry
        columns={2}
        gutter={10}
        items={items()}
        itemRender={(info) => <span class="rendered">{`${info.key}-${info.column}-${info.index}`}</span>}
        onLayoutChange={onLayoutChange}
      />
    ));
    flush();
    runRaf();
    flush();

    const rendered = container.querySelectorAll('.rendered');
    expect(rendered.length).toBe(3);
    expect(rendered[2].textContent).toBe('c-1-2');

    setItems([
      { key: 'a' },
      { key: 'b' },
      { key: 'c', column: 1 },
      { key: 'r' },
    ]);
    flush();
    runRaf();
    flush();
    const itemsEls = container.querySelectorAll('.ant-masonry-item') as NodeListOf<HTMLElement>;
    expect(itemsEls.length).toBe(4);
    expect(itemsEls[3].style.top).toBe('110px');

    // Remove an item: should trigger leaving render briefly then be removed by timer
    vi.useFakeTimers();
    setItems([
      { key: 'a' },
      { key: 'r' },
    ]);
    flush();
    await vi.advanceTimersByTimeAsync(0);
    flush();
    expect(container.querySelectorAll('.ant-masonry-item-fade-leave').length).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(400);
    flush();
    const remaining = container.querySelectorAll('.ant-masonry-item');
    expect(remaining.length).toBe(2);
  });

  it('supports responsive columns via breakpoints and reactive column changes', async () => {
    installRaf();
    mockItemHeights({ A: 100, B: 100, C: 100 });
    const listeners = new Set<(e: any) => void>();
    let width = 500;
    const evaluate = (query: string) => {
      const min = /min-width:\s*(\d+)px/.exec(query);
      const max = /max-width:\s*(\d+)px/.exec(query);
      if (min && width < Number(min[1])) return false;
      if (max && width > Number(max[1])) return false;
      return true;
    };
    window.matchMedia = ((query: string) => ({
      media: query,
      get matches() {
        return evaluate(query);
      },
      addEventListener: (_t: string, cb: any) => listeners.add(cb),
      removeEventListener: (_t: string, cb: any) => listeners.delete(cb),
    })) as any;
    const { container } = render(() => (
      <Masonry
        columns={{ xs: 1, md: 3 }}
        items={[
          { key: 1, children: 'A' },
          { key: 2, children: 'B' },
          { key: 3, children: 'C' },
        ]}
      />
    ));
    flush();
    await Promise.resolve();
    flush();
    runRaf();
    flush();
    const items = container.querySelectorAll('.ant-masonry-item') as NodeListOf<HTMLElement>;
    // xs: 1 column initially
    expect(items[0].style.getPropertyValue('--ant-masonry-item-width')).toBe(
      'calc((100% + 0px) / 1)',
    );
    expect(items[1].style.top).toBe('100px');

    width = 900;
    listeners.forEach((cb) => cb({ matches: true }));
    flush();
    await Promise.resolve();
    flush();
    runRaf();
    flush();
    expect(items[0].style.getPropertyValue('--ant-masonry-item-width')).toBe(
      'calc((100% + 0px) / 3)',
    );
    expect(items[1].style.top).toBe('0px');
    expect(items[2].style.top).toBe('0px');
  });

  it('supports fresh ResizeObserver, semantic slots, refs, RTL and load/error callbacks', async () => {
    installRaf();
    mockItemHeights({ A: 50, B: 60 });
    const observed: Element[] = [];
    let resizeCb: (() => void) | undefined;
    let disconnected = 0;
    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeCb = () => cb([], this as any);
      }
      observe(el: Element) {
        observed.push(el);
      }
      unobserve() {}
      disconnect() {
        disconnected += 1;
      }
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    const onLoad = vi.fn();
    const onError = vi.fn();
    let refEl: HTMLDivElement | null | undefined;
    const ref = {
      get nativeElement() {
        return refEl ?? null;
      },
      set nativeElement(v) {
        refEl = v;
      },
    };
    const { container, unmount } = render(() => (
      <ConfigProvider direction="rtl">
        <Masonry
          ref={ref as any}
          fresh
          rootClassName="root-x"
          class="my-masonry"
          classNames={{ root: 'sem-root', item: 'sem-item' }}
          styles={{ root: { background: 'red' }, item: { 'border-radius': '4px' } }}
          onLoad={onLoad}
          onError={onError}
          items={[
            { key: 'a', children: 'A', className: 'item-a', style: { margin: '1px' } },
            { key: 'b', children: 'B' },
          ]}
        />
      </ConfigProvider>
    ));
    flush();
    runRaf();
    flush();
    const root = container.querySelector('.ant-masonry') as HTMLElement;
    expect(root.className).toContain('ant-masonry-rtl');
    expect(root.className).toContain('root-x');
    expect(root.className).toContain('my-masonry');
    expect(root.className).toContain('sem-root');
    expect(root.style.background).toBe('red');
    expect(refEl).toBe(root);
    const item = container.querySelectorAll('.ant-masonry-item')[0] as HTMLElement;
    expect(item.className).toContain('sem-item');
    expect(item.className).toContain('item-a');
    expect(item.style.borderRadius).toBe('4px');
    expect(item.style.margin).toBe('1px');
    // container + 2 fresh items observed
    expect(observed.length).toBeGreaterThanOrEqual(3);
    expect(disconnected).toBeGreaterThanOrEqual(0);

    // Trigger root resize observer callback -> schedules size collection
    const rafBefore = rafQueue.length;
    resizeCb?.();
    flush();
    expect(rafQueue.length).toBeGreaterThan(rafBefore);

    // Load/error events call user handlers and reschedule measurement
    const beforeLoad = rafQueue.length;
    fireEvent.load(root);
    flush();
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(rafQueue.length).toBeGreaterThan(beforeLoad);
    fireEvent.error(root);
    flush();
    expect(onError).toHaveBeenCalledTimes(1);

    unmount();
    expect(disconnected).toBeGreaterThan(0);
  });

  it('handles empty items and custom prefix', async () => {
    installRaf();
    const { container } = render(() => (
      <Masonry prefixCls="custom-masonry" items={[]} columns={3} />
    ));
    flush();
    runRaf();
    flush();
    const root = container.querySelector('.custom-masonry') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.style.height).toBe('0px');
    expect(root.children.length).toBe(0);
  });
});
