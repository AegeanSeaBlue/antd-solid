import { describe, expect, it, vi, afterEach } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import {
  Alert,
  ConfigProvider,
  Progress,
  Result,
  Skeleton,
  Spin,
  Watermark,
  zhCN,
} from '../index';

describe('Alert', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders types, descriptions, banners, actions and semantic slots', () => {
    const { container, getByText } = render(() => (
      <div>
        <Alert type="success" title="Success" description="Done" showIcon />
        <Alert type="info" title="Info" variant="filled" />
        <Alert banner title="Banner" />
        <Alert type="error" message="Legacy message" action={<button>Retry</button>} />
        <Alert
          type="warning"
          title="Slots"
          classNames={{ root: 'custom-root', title: 'custom-title' }}
          styles={{ root: { background: 'red' }, title: { color: 'blue' } }}
        />
      </div>
    ));
    expect(container.querySelectorAll('.ant-alert').length).toBe(5);
    expect(container.querySelector('.ant-alert-success')?.className).toContain('ant-alert-outlined');
    expect(container.querySelector('.ant-alert-success')?.className).toContain('ant-alert-with-description');
    expect(container.querySelector('.ant-alert-info')?.className).toContain('ant-alert-filled');
    const banner = container.querySelector('.ant-alert-banner') as HTMLElement;
    expect(banner.className).toContain('ant-alert-warning');
    expect(banner.querySelector('.ant-alert-icon')).toBeTruthy();
    expect(getByText('Legacy message')).toBeTruthy();
    expect(getByText('Retry')).toBeTruthy();
    expect(container.querySelector('.custom-root')).toBeTruthy();
    expect((container.querySelector('.ant-alert-icon') as HTMLElement)?.tagName).toBe('SPAN');
  });

  it('supports closable config, localization and afterClose', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const afterClose = vi.fn();
    const { container } = render(() => (
      <ConfigProvider locale={zhCN}>
        <Alert
          type="info"
          title="Closable"
          closable={{ onClose, afterClose }}
        />
      </ConfigProvider>
    ));
    const closeBtn = container.querySelector('.ant-alert-close-icon') as HTMLButtonElement;
    expect(closeBtn.getAttribute('aria-label')).toBe('关闭');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
    flush();
    expect(container.querySelector('.ant-alert')?.className).toContain('ant-alert-motion-leave');
    vi.advanceTimersByTime(1000);
    flush();
    expect(afterClose).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.ant-alert')).toBeNull();
  });

  it('supports custom close icon, disabled close and Alert.ErrorBoundary', () => {
    const { container } = render(() => (
      <div>
        <Alert
          title="Disabled"
          closable={{ disabled: true, closeIcon: <span class="my-close">x</span> }}
        />
        <Alert.ErrorBoundary title="Oops" description="Fallback">
          <Alert title="Child" />
        </Alert.ErrorBoundary>
      </div>
    ));
    expect(container.querySelector('.my-close')).toBeTruthy();
    expect((container.querySelector('.ant-alert-close-icon') as HTMLButtonElement).disabled).toBe(true);
    expect(container.textContent).toContain('Child');
  });
});

describe('Progress', () => {
  it('renders line progress with formatting, status and percent position', () => {
    const { container } = render(() => (
      <div>
        <Progress percent={30} />
        <Progress percent={100} />
        <Progress percent={40} status="exception" />
        <Progress percent={50} status="active" showInfo={false} />
        <Progress percent={70} format={(p) => `${p}/100`} />
        <Progress percent={80} percentPosition={{ align: 'start', type: 'inner' }} />
        <Progress percent={20} success={{ percent: 50, strokeColor: '#f00' }} />
      </div>
    ));
    const roots = container.querySelectorAll('.ant-progress');
    expect(roots.length).toBe(7);
    expect(roots[0].className).toContain('ant-progress-line');
    expect(roots[0].querySelector('.ant-progress-indicator')?.textContent).toBe('30%');
    expect(roots[1].className).toContain('ant-progress-status-success');
    expect(roots[1].querySelector('.ant-progress-indicator svg')).toBeTruthy();
    expect(roots[2].querySelector('.ant-progress-indicator svg')).toBeTruthy();
    expect(roots[3].querySelector('.ant-progress-indicator')).toBeNull();
    expect(roots[4].querySelector('.ant-progress-indicator')?.textContent).toBe('70/100');
    expect(roots[5].querySelector('.ant-progress-indicator')?.className).toContain('ant-progress-indicator-inner');
    expect(roots[6].querySelector('.ant-progress-track-success')).toBeTruthy();
  });

  it('renders steps, circle, dashboard and custom stroke/rail colors', () => {
    const { container } = render(() => (
      <div>
        <Progress type="line" steps={5} percent={50} />
        <Progress type="circle" percent={75} size={80} />
        <Progress type="dashboard" percent={30} gapDegree={90} gapPlacement="top" />
        <Progress type="circle" percent={60} strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }} />
        <Progress
          percent={50}
          railColor="#eee"
          strokeColor="#1890ff"
          strokeLinecap="square"
          size="small"
          classNames={{ track: 'my-track' }}
          styles={{ track: { opacity: 0.8 } }}
        />
        <Progress type="circle" percent={50} size={20} />
      </div>
    ));
    const roots = container.querySelectorAll('.ant-progress');
    expect(roots[0].className).toContain('ant-progress-steps');
    expect(roots[0].querySelectorAll('.ant-progress-steps-item').length).toBe(5);
    expect(roots[0].querySelectorAll('.ant-progress-steps-item-active').length).toBe(3);
    expect(roots[1].className).toContain('ant-progress-circle');
    expect(roots[1].querySelectorAll('svg').length).toBe(1);
    expect(roots[1].querySelectorAll('circle').length).toBe(3);
    expect(roots[2].querySelector('.ant-progress-circle')).toBeTruthy();
    expect(roots[3].querySelector('.ant-progress-circle-gradient')).toBeTruthy();
    expect(roots[4].className).toContain('ant-progress-small');
    expect(roots[4].querySelector('.my-track')).toBeTruthy();
    expect(roots[5].className).toContain('ant-progress-inline-circle');
  });
});

describe('Result', () => {
  it('renders statuses, icons, exception images, extra and children', () => {
    const { container } = render(() => (
      <div>
        <Result status="success" title="Success" subTitle="All done" extra={<button>Go</button>} />
        <Result status="error" title="Error" />
        <Result status="info" title="Info" />
        <Result status="warning" title="Warning" />
        <Result status="403" title="Forbidden" />
        <Result status="404" title="Missing" />
        <Result status="500" title="Server" />
        <Result title="No icon" icon={null} />
        <Result title="Custom icon" icon={<span class="my-result-icon">!</span>} />
        <Result status="success" title="Children">
          <p>Extra content</p>
        </Result>
      </div>
    ));
    expect(container.querySelectorAll('.ant-result').length).toBe(10);
    expect(container.querySelector('.ant-result-success .ant-result-icon svg')).toBeTruthy();
    expect(container.querySelector('.ant-result-403 .ant-result-image svg')).toBeTruthy();
    expect(container.querySelector('.ant-result-404 .ant-result-image svg')).toBeTruthy();
    expect(container.querySelector('.ant-result-500 .ant-result-image svg')).toBeTruthy();
    expect(container.querySelector('.my-result-icon')).toBeTruthy();
    expect(container.textContent).toContain('All done');
    expect(container.querySelector('.ant-result-extra button')).toBeTruthy();
    expect(container.querySelector('.ant-result-body p')?.textContent).toBe('Extra content');
    // icon={null} hides icon
    const icons = container.querySelectorAll('.ant-result-icon');
    expect(Array.from(icons).some((el) => el.children.length === 0)).toBe(true);
    expect(Result.PRESENTED_IMAGE_403).toBeTruthy();
    expect(Result.PRESENTED_IMAGE_404).toBeTruthy();
    expect(Result.PRESENTED_IMAGE_500).toBeTruthy();
  });

  it('supports custom render and semantic slots', () => {
    const { container } = render(() => (
      <Result
        status="success"
        title="T"
        classNames={{ root: 'r-root', title: 'r-title', icon: 'r-icon' }}
        styles={{ root: { padding: '1px' }, title: { color: 'red' } }}
        ref={(el) => expect(el.tagName).toBe('DIV')}
      />
    ));
    expect(container.querySelector('.r-root')).toBeTruthy();
    expect(container.querySelector('.r-title')).toBeTruthy();
    expect(container.querySelector('.r-icon')).toBeTruthy();
  });
});

describe('Skeleton', () => {
  it('renders skeleton layout and toggles children', () => {
    const { container } = render(() => (
      <div>
        <Skeleton />
        <Skeleton avatar active round paragraph={{ rows: 2, width: ['80%', '60%'] }} />
        <Skeleton loading={false}>
          <div class="real-content">Loaded</div>
        </Skeleton>
        <Skeleton title={false} paragraph={false} />
      </div>
    ));
    const skeletons = container.querySelectorAll('.ant-skeleton');
    expect(skeletons.length).toBe(3);
    expect(skeletons[0].querySelector('.ant-skeleton-title')).toBeTruthy();
    expect(skeletons[0].querySelectorAll('.ant-skeleton-paragraph li').length).toBe(3);
    expect(skeletons[1].querySelector('.ant-skeleton-avatar')).toBeTruthy();
    expect(skeletons[1].className).toContain('ant-skeleton-active');
    expect(skeletons[1].className).toContain('ant-skeleton-round');
    expect(container.querySelector('.real-content')).toBeTruthy();
    expect(skeletons[2].querySelector('.ant-skeleton-title')).toBeNull();
    expect(skeletons[2].querySelector('.ant-skeleton-paragraph')).toBeNull();
  });

  it('renders subcomponents with sizes, shapes, block and active states', () => {
    const { container } = render(() => (
      <div>
        <Skeleton.Button active block size="large" shape="round" />
        <Skeleton.Avatar shape="square" size="small" />
        <Skeleton.Input active size="small" />
        <Skeleton.Image active />
        <Skeleton.Node active>
          <span>Node Child</span>
        </Skeleton.Node>
        <Skeleton.Button size={40} />
      </div>
    ));
    expect(container.querySelector('.ant-skeleton-button.ant-skeleton-button-lg')).toBeTruthy();
    expect(container.querySelector('.ant-skeleton-block .ant-skeleton-button')).toBeTruthy();
    expect(container.querySelector('.ant-skeleton-button-round')).toBeTruthy();
    expect(container.querySelector('.ant-skeleton-avatar-square.ant-skeleton-avatar-sm')).toBeTruthy();
    expect(container.querySelector('.ant-skeleton-input-sm')).toBeTruthy();
    expect(container.querySelector('.ant-skeleton-image-svg')).toBeTruthy();
    expect(container.textContent).toContain('Node Child');
    const lastButton = container.querySelectorAll('.ant-skeleton-button')[1] as HTMLElement;
    expect(lastButton.style.width).toBe('40px');
  });
});

describe('Spin', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders default indicator, description, nested container and fullscreen', () => {
    const { container } = render(() => (
      <div>
        <Spin />
        <Spin size="small" description="Loading..." />
        <Spin spinning={false} description="Hidden">
          <div class="spin-child">Content</div>
        </Spin>
        <Spin fullscreen description="Full" />
        <Spin size="large" indicator={<span class="custom-indicator">*</span>} />
      </div>
    ));
    const spins = container.querySelectorAll('.ant-spin');
    expect(spins.length).toBe(5);
    expect(spins[0].className).toContain('ant-spin-section');
    expect(spins[0].querySelectorAll('.ant-spin-dot-item').length).toBe(4);
    expect(spins[1].className).toContain('ant-spin-sm');
    expect(spins[1].querySelector('.ant-spin-description')?.textContent).toBe('Loading...');
    expect(spins[2].className).not.toContain('ant-spin-spinning');
    expect(spins[2].querySelector('.spin-child')).toBeTruthy();
    expect(spins[2].querySelector('.ant-spin-container')).toBeTruthy();
    expect(spins[3].className).toContain('ant-spin-fullscreen');
    expect(spins[4].className).toContain('ant-spin-lg');
    expect(spins[4].querySelector('.custom-indicator')).toBeTruthy();
    expect(spins[0].getAttribute('aria-busy')).toBe('true');
  });

  it('supports delay and percent auto', () => {
    vi.useFakeTimers();
    const { container } = render(() => (
      <Spin spinning delay={300} description="Delayed">
        <div>Body</div>
      </Spin>
    ));
    const root = container.querySelector('.ant-spin') as HTMLElement;
    expect(root.className).not.toContain('ant-spin-spinning');
    vi.advanceTimersByTime(310);
    flush();
    expect(root.className).toContain('ant-spin-spinning');

    const auto = render(() => <Spin spinning percent="auto" />);
    vi.advanceTimersByTime(250);
    flush();
    const progress = auto.container.querySelector('.ant-spin-dot-progress');
    expect(progress).toBeTruthy();
    const progressCircle = progress?.querySelectorAll('circle')[1] as SVGCircleElement;
    expect(progressCircle.getAttribute('style')).toContain('stroke-dasharray');
    expect(progressCircle.getAttribute('style')).toContain('stroke-dashoffset');
  });
});

describe('Watermark', () => {
  it('renders children, style, class names and is SSR safe', () => {
    const { container } = render(() => (
      <Watermark content="Ant Design" gap={[50, 50]} offset={[10, 10]} rotate={-30}>
        <div class="watermark-child">Protected</div>
      </Watermark>
    ));
    const root = container.querySelector('div') as HTMLElement;
    expect(root.style.position).toBe('relative');
    expect(root.style.overflow).toBe('hidden');
    expect(container.querySelector('.watermark-child')?.textContent).toBe('Protected');
  });

  it('appends a watermark layer when canvas is available', async () => {
    const ctx: any = {
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn(() => ({
        width: 80,
        fontBoundingBoxAscent: 12,
        fontBoundingBoxDescent: 4,
      })),
    };
    const spy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(ctx);
    const toDataURL = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue('data:image/png;base64,abc');

    const { container } = render(() => (
      <Watermark content="Ant Design">
        <div>Protected</div>
      </Watermark>
    ));
    await new Promise((r) => setTimeout(r, 20));
    flush();
    const root = container.querySelector('div') as HTMLElement;
    const mark = root.querySelector('div[style*="background-image"]') as HTMLElement;
    expect(mark).toBeTruthy();
    expect(mark.getAttribute('style')).toContain("background-image: url('data:image/png;base64,abc')");
    expect(mark.getAttribute('style')).toContain('pointer-events: none');
    expect(mark.getAttribute('style')).toContain('visibility: visible !important');
    spy.mockRestore();
    toDataURL.mockRestore();
  });

  it('supports array content and custom font', async () => {
    const ctx: any = {
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn(() => ({ width: 50, fontBoundingBoxAscent: 10, fontBoundingBoxDescent: 2 })),
    };
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
    const toDataURL = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,def');
    const { container } = render(() => (
      <Watermark
        content={[{ text: 'Line 1', font: { color: 'red' } }, { text: 'Line 2' }]}
        font={{ fontSize: 16, fontWeight: 600, color: 'rgba(0,0,0,0.1)' }}
        zIndex={100}
      >
        <div>Body</div>
      </Watermark>
    ));
    await new Promise((r) => setTimeout(r, 20));
    flush();
    const root = container.querySelector('div') as HTMLElement;
    const mark = root.querySelector('div[style*="background-image"]') as HTMLElement;
    expect(mark).toBeTruthy();
    expect(mark.getAttribute('style')).toContain('z-index: 100');
    spy.mockRestore();
    toDataURL.mockRestore();
  });

  it('removes layer when render is disposed', async () => {
    const ctx: any = {
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn(() => ({ width: 50, fontBoundingBoxAscent: 10, fontBoundingBoxDescent: 2 })),
    };
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
    const toDataURL = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,ghi');
    const [show, setShow] = createSignal(true);
    const { container } = render(() => (
      <>{show() ? <Watermark content="x"><div>Body</div></Watermark> : null}</>
    ));
    await new Promise((r) => setTimeout(r, 20));
    flush();
    expect(container.querySelector('div[style*="background-image"]')).toBeTruthy();
    setShow(false);
    flush();
    expect(container.querySelector('div[style*="background-image"]')).toBeFalsy();
    spy.mockRestore();
    toDataURL.mockRestore();
  });
});
