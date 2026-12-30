import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
import { ConfigProvider, Splitter, zhCN } from '../index';

const originalRect = HTMLElement.prototype.getBoundingClientRect;

function mockContainerSize(width = 400, height = 200) {
  HTMLElement.prototype.getBoundingClientRect = function () {
    return {
      width,
      height,
      top: 0,
      left: 0,
      right: width,
      bottom: height,
      x: 0,
      y: 0,
      toJSON() {},
    } as DOMRect;
  };
}

function setPagePos(event: Event, pageX: number, pageY: number) {
  Object.defineProperty(event, 'pageX', { value: pageX, configurable: true });
  Object.defineProperty(event, 'pageY', { value: pageY, configurable: true });
  return event;
}

function dispatchMouse(target: EventTarget, type: string, pageX = 0, pageY = 0) {
  const event = setPagePos(new MouseEvent(type, { bubbles: true, cancelable: true }), pageX, pageY);
  target.dispatchEvent(event);
  return event;
}

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Splitter', () => {
  it('renders panels, dragger semantics and extracted styles', async () => {
    mockContainerSize(400, 200);
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <Splitter style={{ height: '200px' }}>
          <Splitter.Panel size="30%">Start</Splitter.Panel>
          <Splitter.Panel>End</Splitter.Panel>
        </Splitter>
      </StyleProvider>
    ));
    flush();
    await Promise.resolve();
    flush();

    const root = container.querySelector('.ant-splitter') as HTMLElement;
    expect(root.className).toContain('ant-splitter-horizontal');
    expect(root.style.height).toBe('200px');
    const panels = container.querySelectorAll('.ant-splitter-panel');
    expect(panels.length).toBe(2);
    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    expect(dragger.className).toContain('ant-splitter-bar-dragger');
    expect(dragger.getAttribute('aria-orientation')).toBe('vertical');
    expect(dragger.getAttribute('aria-disabled')).toBe('false');
    expect(dragger.getAttribute('aria-valuenow')).toBe('30');
    expect(container.querySelectorAll('.ant-splitter-bar').length).toBe(1);

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-splitter{');
    expect(css).toContain('.ant-splitter-panel{');
    expect(css).toContain('cursor:col-resize');
    expect(css).toContain('--ant-splitter-bar-preview-offset');
  });

  it('supports orientation/vertical/layout precedence and vertical styles', async () => {
    mockContainerSize(400, 200);
    const { container } = render(() => (
      <>
        <Splitter orientation="vertical" vertical={false} layout="horizontal">
          <Splitter.Panel>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
        <Splitter vertical>
          <Splitter.Panel>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
        <Splitter layout="vertical">
          <Splitter.Panel>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
      </>
    ));
    flush();
    await Promise.resolve();
    flush();
    const roots = container.querySelectorAll('.ant-splitter');
    expect(roots[0].className).toContain('ant-splitter-vertical');
    expect(roots[1].className).toContain('ant-splitter-vertical');
    expect(roots[2].className).toContain('ant-splitter-vertical');
    const draggers = container.querySelectorAll('[role="separator"]');
    expect(draggers[0].getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('resizes panels with mouse drag, clamps min/max and emits callbacks', async () => {
    mockContainerSize(400, 200);
    const onResizeStart = vi.fn();
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const { container } = render(() => (
      <Splitter onResizeStart={onResizeStart} onResize={onResize} onResizeEnd={onResizeEnd}>
        <Splitter.Panel defaultSize={100} min={50} max={150}>
          A
        </Splitter.Panel>
        <Splitter.Panel defaultSize={300} min={100}>
          B
        </Splitter.Panel>
      </Splitter>
    ));
    flush();
    await Promise.resolve();
    flush();
    const panels = container.querySelectorAll('.ant-splitter-panel') as NodeListOf<HTMLElement>;
    expect(panels[0].style.flexBasis).toBe('100px');
    expect(panels[1].style.flexBasis).toBe('300px');

    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    dispatchMouse(dragger, 'mousedown', 100, 0);
    flush();
    expect(onResizeStart).toHaveBeenCalledWith([100, 300]);
    expect(dragger.className).toContain('ant-splitter-bar-dragger-active');
    expect(container.querySelector('.ant-splitter-mask')).toBeTruthy();

    dispatchMouse(window, 'mousemove', 160, 0);
    flush();
    expect(onResize).toHaveBeenLastCalledWith([150, 250]);
    expect(panels[0].style.flexBasis).toBe('150px');
    expect(panels[1].style.flexBasis).toBe('250px');

    // Move past the max constraint: clamped to max 150
    dispatchMouse(window, 'mousemove', 250, 0);
    flush();
    expect(onResize).toHaveBeenLastCalledWith([150, 250]);

    dispatchMouse(window, 'mouseup', 250, 0);
    flush();
    expect(onResizeEnd).toHaveBeenCalledWith([150, 250]);
    expect(container.querySelector('.ant-splitter-mask')).toBeFalsy();
    expect(dragger.className).not.toContain('ant-splitter-bar-dragger-active');
  });

  it('supports lazy dragging preview and commits on mouseup', async () => {
    mockContainerSize(400, 200);
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const { container } = render(() => (
      <Splitter lazy onResize={onResize} onResizeEnd={onResizeEnd}>
        <Splitter.Panel defaultSize={100} max={150}>A</Splitter.Panel>
        <Splitter.Panel defaultSize={300} min={100}>B</Splitter.Panel>
      </Splitter>
    ));
    flush();
    await Promise.resolve();
    flush();
    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    dispatchMouse(dragger, 'mousedown', 100, 0);
    dispatchMouse(window, 'mousemove', 150, 0);
    flush();
    expect(onResize).not.toHaveBeenCalled();
    const preview = container.querySelector('.ant-splitter-bar-preview') as HTMLElement;
    expect(preview.className).toContain('ant-splitter-bar-preview-active');
    expect(preview.style.getPropertyValue('--ant-splitter-bar-preview-offset')).toBe('50px');
    // preview constrained by max (150-100=50)
    dispatchMouse(window, 'mousemove', 300, 0);
    flush();
    expect(preview.style.getPropertyValue('--ant-splitter-bar-preview-offset')).toBe('50px');
    dispatchMouse(window, 'mouseup', 300, 0);
    flush();
    expect(onResizeEnd).toHaveBeenCalledWith([150, 250]);
    expect(container.querySelector('.ant-splitter-bar-preview')?.className).not.toContain(
      'preview-active',
    );
  });

  it('collapses/expands panels, restores sizes and respects destroyOnHidden', async () => {
    mockContainerSize(400, 200);
    const onCollapse = vi.fn();
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const { container } = render(() => (
      <ConfigProvider locale={zhCN}>
        <Splitter
          collapsible={{ start: true, end: true, showCollapsibleIcon: true }}
          destroyOnHidden
          onCollapse={onCollapse}
          onResize={onResize}
          onResizeEnd={onResizeEnd}
        >
          <Splitter.Panel defaultSize={120}>A</Splitter.Panel>
          <Splitter.Panel defaultSize={280}>B</Splitter.Panel>
        </Splitter>
      </ConfigProvider>
    ));
    flush();
    await Promise.resolve();
    flush();
    const bars = container.querySelectorAll('.ant-splitter-bar-collapse-bar');
    expect(bars.length).toBe(2);
    const startBar = container.querySelector('.ant-splitter-bar-collapse-bar-start') as HTMLElement;
    expect(startBar.className).toContain('ant-splitter-bar-collapse-bar-always-visible');
    expect(startBar.getAttribute('aria-label')).toBe('切换起始面板');

    fireEvent.click(startBar);
    flush();
    expect(onCollapse).toHaveBeenCalledWith([true, false], [0, 400]);
    expect(onResize).toHaveBeenCalledWith([0, 400]);
    expect(onResizeEnd).toHaveBeenCalledWith([0, 400]);
    const panels = container.querySelectorAll('.ant-splitter-panel') as NodeListOf<HTMLElement>;
    expect(panels[0].className).toContain('ant-splitter-panel-hidden');
    // destroyOnHidden hides collapsed panel content
    expect(panels[0].textContent).toBe('');

    const endBar = container.querySelector('.ant-splitter-bar-collapse-bar-end') as HTMLElement;
    expect(endBar.getAttribute('aria-label')).toBe('切换结束面板');
    fireEvent.click(endBar);
    flush();
    expect(onCollapse).toHaveBeenLastCalledWith([false, false], [120, 280]);
    expect(panels[0].textContent).toBe('A');
    expect(panels[0].style.flexBasis).toBe('120px');
  });

  it('supports collapsible panel-level options, keyboard activation and custom icons', async () => {
    mockContainerSize(400, 200);
    const onCollapse = vi.fn();
    const { container } = render(() => (
      <Splitter
        collapsible={{ icon: { start: <span class="custom-start">S</span>, end: <span class="custom-end">E</span> } }}
        draggerIcon={<span class="custom-drag">D</span>}
        onCollapse={onCollapse}
      >
        <Splitter.Panel
          defaultSize={150}
          collapsible={{ end: true, showCollapsibleIcon: 'auto' }}
        >
          A
        </Splitter.Panel>
        <Splitter.Panel defaultSize={250} collapsible={{ start: true, showCollapsibleIcon: true }}>
          B
        </Splitter.Panel>
      </Splitter>
    ));
    flush();
    await Promise.resolve();
    flush();
    expect(container.querySelector('.custom-drag')?.textContent).toBe('D');
    const startBar = container.querySelector('.ant-splitter-bar-collapse-bar-start') as HTMLElement;
    expect(startBar).toBeTruthy();
    expect(startBar.className).toContain('ant-splitter-bar-collapse-bar-hover-only');
    expect(startBar.className).toContain('ant-splitter-bar-collapse-bar-customize');
    expect(startBar.querySelector('.custom-start')?.textContent).toBe('S');
    fireEvent.keyDown(startBar, { key: 'Enter' });
    flush();
    expect(onCollapse).toHaveBeenCalledWith(expect.any(Array), expect.any(Array));
  });

  it('supports semantic classNames/styles, rootClassName, double click and panel resizable=false', async () => {
    mockContainerSize(400, 200);
    const onDraggerDoubleClick = vi.fn();
    const { container } = render(() => (
      <Splitter
        rootClassName="custom-root"
        class="my-splitter"
        classNames={{
          root: 'sem-root',
          panel: 'sem-panel',
          dragger: { default: 'sem-dragger', active: 'sem-dragger-active' },
        }}
        styles={{
          root: { color: 'red' },
          panel: { padding: '4px' },
          dragger: { default: { width: '4px' }, active: { width: '6px' } },
        }}
        onDraggerDoubleClick={onDraggerDoubleClick}
      >
        <Splitter.Panel defaultSize={200} resizable={false}>
          A
        </Splitter.Panel>
        <Splitter.Panel defaultSize={200}>B</Splitter.Panel>
      </Splitter>
    ));
    flush();
    await Promise.resolve();
    flush();
    const root = container.querySelector('.ant-splitter') as HTMLElement;
    expect(root.className).toContain('custom-root');
    expect(root.className).toContain('my-splitter');
    expect(root.className).toContain('sem-root');
    expect(root.style.color).toBe('red');
    const panel = container.querySelector('.ant-splitter-panel') as HTMLElement;
    expect(panel.className).toContain('sem-panel');
    expect(panel.style.padding).toBe('4px');
    const bar = container.querySelector('.ant-splitter-bar') as HTMLElement;
    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    expect(dragger.className).toContain('sem-dragger');
    expect(dragger.className).toContain('ant-splitter-bar-dragger-disabled');
    expect(dragger.getAttribute('aria-disabled')).toBe('true');
    expect(dragger.style.width).toBe('4px');
    fireEvent.dblClick(dragger);
    expect(onDraggerDoubleClick).toHaveBeenCalledWith(0);
    expect(bar).toBeTruthy();

    // resizable=false prevents drag start
    const onResizeStart = vi.fn();
    const { container: c2 } = render(() => (
      <Splitter onResizeStart={onResizeStart}>
        <Splitter.Panel defaultSize={200} resizable={false}>
          A
        </Splitter.Panel>
        <Splitter.Panel defaultSize={200}>B</Splitter.Panel>
      </Splitter>
    ));
    const drag2 = c2.querySelector('[role="separator"]') as HTMLElement;
    dispatchMouse(drag2, 'mousedown', 10, 0);
    expect(onResizeStart).not.toHaveBeenCalled();
  });

  it('ignores the second mousedown of a double click drag and updates reactive panels', async () => {
    mockContainerSize(400, 200);
    const onResizeStart = vi.fn();
    const [panelSize, setPanelSize] = createSignal<number>(100);
    const [show, setShow] = createSignal(true);
    const now = vi.spyOn(Date, 'now');
    now.mockReturnValue(1000);
    const { container } = render(() => (
      <Splitter onResizeStart={onResizeStart}>
        <Splitter.Panel size={panelSize()}>A</Splitter.Panel>
        <Splitter.Panel size={400 - panelSize()}>B</Splitter.Panel>
      </Splitter>
    ));
    flush();
    await Promise.resolve();
    flush();
    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    dispatchMouse(dragger, 'mousedown', 100, 0);
    now.mockReturnValue(1100);
    dispatchMouse(dragger, 'mousedown', 100, 0);
    expect(onResizeStart).toHaveBeenCalledTimes(1);
    dispatchMouse(window, 'mouseup', 100, 0);

    const panels = container.querySelectorAll('.ant-splitter-panel') as NodeListOf<HTMLElement>;
    setPanelSize(200);
    flush();
    expect(panels[0].style.flexBasis).toBe('200px');
    expect(panels[1].style.flexBasis).toBe('200px');
    setShow(false);
    flush();
  });

  it('reverses drag direction in RTL and toggles orientation reactively', async () => {
    mockContainerSize(400, 200);
    const onResize = vi.fn();
    const [orientation, setOrientation] = createSignal<'horizontal' | 'vertical'>('horizontal');
    const { container } = render(() => (
      <ConfigProvider direction="rtl">
        <Splitter orientation={orientation()} onResize={onResize}>
          <Splitter.Panel defaultSize={100}>A</Splitter.Panel>
          <Splitter.Panel defaultSize={300}>B</Splitter.Panel>
        </Splitter>
      </ConfigProvider>
    ));
    flush();
    await Promise.resolve();
    flush();
    const root = container.querySelector('.ant-splitter') as HTMLElement;
    expect(root.className).toContain('ant-splitter-rtl');
    const dragger = container.querySelector('[role="separator"]') as HTMLElement;
    dispatchMouse(dragger, 'mousedown', 100, 0);
    dispatchMouse(window, 'mousemove', 150, 0);
    flush();
    // In RTL horizontal, positive pointer movement shrinks the first panel
    expect(onResize).toHaveBeenLastCalledWith([50, 350]);
    dispatchMouse(window, 'mouseup', 150, 0);

    setOrientation('vertical');
    flush();
    expect(root.className).toContain('ant-splitter-vertical');
    expect(dragger.getAttribute('aria-orientation')).toBe('horizontal');
  });
});
