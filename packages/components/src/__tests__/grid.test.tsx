import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, fireEvent } from '@solidjs/testing-library';
import { createEffect, createSignal, flush, Show } from 'solid-js';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
import { Col, ConfigProvider, Grid, Row, useBreakpoint } from '../index';

interface MediaListener {
  (event: MediaQueryListEvent): void;
}
interface MediaEntry {
  query: string;
  listeners: Set<MediaListener>;
  matches: boolean;
}

function setupMatchMedia(initialWidth: number) {
  let width = initialWidth;
  const entries: MediaEntry[] = [];
  const evaluate = (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query);
    const max = /max-width:\s*(\d+)px/.exec(query);
    if (min && width < Number(min[1])) return false;
    if (max && width > Number(max[1])) return false;
    return true;
  };
  window.matchMedia = ((query: string) => {
    const entry: MediaEntry = { query, listeners: new Set(), matches: evaluate(query) };
    entries.push(entry);
    const mql = {
      media: query,
      get matches() {
        return entry.matches;
      },
      addEventListener: (_type: string, listener: MediaListener) => entry.listeners.add(listener),
      removeEventListener: (_type: string, listener: MediaListener) => entry.listeners.delete(listener),
      addListener: (listener: MediaListener) => entry.listeners.add(listener),
      removeListener: (listener: MediaListener) => entry.listeners.delete(listener),
    };
    return mql as unknown as MediaQueryList;
  }) as any;

  const setWidth = (next: number) => {
    width = next;
    for (const entry of entries) {
      const matches = evaluate(entry.query);
      if (matches !== entry.matches) {
        entry.matches = matches;
        const event = { matches, media: entry.query } as MediaQueryListEvent;
        entry.listeners.forEach((listener) => listener(event));
      }
    }
  };
  return { setWidth, entries };
}

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
});

describe('Grid', () => {
  it('renders Row/Col basic classes and inline gutter/flex styles', () => {
    const { container } = render(() => (
      <Row justify="space-between" align="middle" wrap={false} style={{ padding: '1px' }}>
        <Col span={12} flex="1 1 auto" id="col-a">
          A
        </Col>
        <Col span={12} order={2} offset={1} push={2} pull={1} flex={0}>
          B
        </Col>
      </Row>
    ));
    const row = container.querySelector('.ant-row') as HTMLElement;
    expect(row.className).toContain('ant-row-space-between');
    expect(row.className).toContain('ant-row-middle');
    expect(row.className).toContain('ant-row-no-wrap');
    expect(row.style.padding).toBe('1px');

    const cols = container.querySelectorAll('.ant-col');
    const colA = cols[0] as HTMLElement;
    expect(colA.id).toBe('col-a');
    expect(colA.className).toContain('ant-col-12');
    expect(colA.style.flex).toBe('1 1 auto');
    // wrap=false applies min-width: 0 to flex columns
    expect(colA.style.minWidth).toBe('0');

    const colB = cols[1] as HTMLElement;
    expect(colB.className).toContain('ant-col-order-2');
    expect(colB.className).toContain('ant-col-offset-1');
    expect(colB.className).toContain('ant-col-push-2');
    expect(colB.className).toContain('ant-col-pull-1');
    expect(colB.style.flex).toBe('0 0 auto');
  });

  it('handles static and responsive gutter, align and justify', async () => {
    setupMatchMedia(800);
    const { container } = render(() => (
      <Row gutter={[16, { md: 24 }]} justify={{ md: 'center' }} align={{ xs: 'top', md: 'bottom' }}>
        <Col span={12}>A</Col>
      </Row>
    ));
    flush();
    await Promise.resolve();
    flush();
    const row = container.querySelector('.ant-row') as HTMLElement;
    expect(row.style.marginInline).toBe('-8px');
    expect(row.style.rowGap).toBe('24px');
    expect(row.className).toContain('ant-row-center');
    expect(row.className).toContain('ant-row-bottom');
    const col = container.querySelector('.ant-col') as HTMLElement;
    expect(col.style.paddingInline).toBe('8px');
  });

  it('sets responsive Col classes, CSS variables and media-query styles', () => {
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <Row>
          <Col xs={24} md={{ span: 8, offset: 2, order: 1, flex: '1 1 100px' }}>
            A
          </Col>
          <Col span={0} md={0}>
            B
          </Col>
        </Row>
      </StyleProvider>
    ));
    const col = container.querySelectorAll('.ant-col')[0] as HTMLElement;
    expect(col.className).toContain('ant-col-xs-24');
    expect(col.className).toContain('ant-col-md-8');
    expect(col.className).toContain('ant-col-md-offset-2');
    expect(col.className).toContain('ant-col-md-order-1');
    expect(col.className).toContain('ant-col-md-flex');
    expect(col.style.getPropertyValue('--ant-col-md-flex')).toBe('1 1 100px');

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-col-md-8');
    expect(css).toContain('@media (min-width: 768px)');
    expect(css).toContain('--ant-grid-display:block');
    expect(css).toContain('--ant-col-md-flex');
    expect(css).toMatch(/:where\(\.css-[^)]+\)\.ant-col-24/);
  });

  it('matches antd responsive breakpoints reactively and exposes useBreakpoint/Grid.useBreakpoint', async () => {
    const media = setupMatchMedia(500);
    let latest: Record<string, boolean | undefined> = {};
    function Probe() {
      const screens = useBreakpoint();
      const screens2 = Grid.useBreakpoint();
      createEffect(
        () => screens(),
        (value) => {
          latest = value;
        },
      );
      return (
        <div class="probe">
          {String(!!screens().md)}-{String(!!screens2().lg)}
        </div>
      );
    }
    const { container } = render(() => <Probe />);
    flush();
    await Promise.resolve();
    flush();
    expect(container.querySelector('.probe')?.textContent).toBe('false-false');
    expect(latest.xs).toBe(true);
    expect(latest.sm).toBe(false);
    expect(latest.md).toBe(false);

    media.setWidth(1200);
    flush();
    await Promise.resolve();
    flush();
    expect(container.querySelector('.probe')?.textContent).toBe('true-true');
    expect(latest.xl).toBe(true);
  });

  it('updates responsive Row classes when viewport changes', async () => {
    const media = setupMatchMedia(500);
    const { container } = render(() => (
      <Row justify={{ md: 'end' }} gutter={{ md: 20 }}>
        <Col md={12}>A</Col>
      </Row>
    ));
    flush();
    await Promise.resolve();
    flush();
    const row = container.querySelector('.ant-row') as HTMLElement;
    expect(row.className).not.toContain('ant-row-end');
    expect(row.style.marginInline).toBe('');

    media.setWidth(900);
    flush();
    await Promise.resolve();
    flush();
    expect(row.className).toContain('ant-row-end');
    expect(row.style.marginInline).toBe('-10px');
    expect((container.querySelector('.ant-col') as HTMLElement | null)?.style.paddingInline).toBe('10px');
  });

  it('supports RTL direction and ref/id', () => {
    let rowEl: HTMLDivElement | undefined;
    const { container } = render(() => (
      <ConfigProvider direction="rtl">
        <Row id="row-id" ref={(el) => (rowEl = el)}>
          <Col span={6}>A</Col>
        </Row>
      </ConfigProvider>
    ));
    const row = container.querySelector('.ant-row') as HTMLElement;
    expect(row.id).toBe('row-id');
    expect(rowEl).toBe(row);
    expect(row.className).toContain('ant-row-rtl');
    expect(container.querySelector('.ant-col')?.className).toContain('ant-col-rtl');
  });

  it('keeps Row mounted across reactive prop changes', async () => {
    const [wrap, setWrap] = createSignal(true);
    const [visible, setVisible] = createSignal(true);
    const { container } = render(() => (
      <Show when={visible()}>
        <Row wrap={wrap()} gutter={wrap() ? 8 : 0}>
          <Col span={12}>A</Col>
        </Row>
      </Show>
    ));
    expect(container.querySelector('.ant-row')?.className).not.toContain('ant-row-no-wrap');
    setWrap(false);
    flush();
    expect(container.querySelector('.ant-row')?.className).toContain('ant-row-no-wrap');
    setVisible(false);
    flush();
    expect(container.querySelector('.ant-row')).toBeFalsy();
  });
});
