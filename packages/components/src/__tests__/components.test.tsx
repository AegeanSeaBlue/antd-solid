import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal, flush, Show } from 'solid-js';
import {
  App,
  Button,
  ConfigProvider,
  Content,
  Divider,
  Flex,
  Footer,
  Header,
  Input,
  Layout,
  Paragraph,
  Sider,
  Space,
  Text,
  TextArea,
  Title,
  Typography,
  darkAlgorithm,
  useApp,
  zhCN,
} from '../index';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';

describe('Input', () => {
  it('supports uncontrolled typing, onChange and allowClear', () => {
    const onChange = vi.fn();
    const { container, getByRole } = render(() => (
      <Input allowClear onChange={onChange} placeholder="name" />
    ));
    const input = container.querySelector('input')!;
    expect(input.placeholder).toBe('name');
    fireEvent.input(input, { target: { value: 'antd' } });
    flush();
    expect(onChange).toHaveBeenCalledWith('antd', expect.anything());
    expect(input.value).toBe('antd');
    const clear = getByRole('button');
    fireEvent.click(clear);
    flush();
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith('', expect.anything());
  });

  it('supports controlled value, prefix/suffix/addons and sizes', () => {
    const { container } = render(() => (
      <ConfigProvider componentSize="large">
        <Input
          value="fixed"
          prefix={<span>P</span>}
          suffix={<span>S</span>}
          addonBefore="https://"
          addonAfter=".com"
          class="my-input"
        />
      </ConfigProvider>
    ));
    expect(container.querySelector('.ant-input-group-wrapper')?.className).toContain('my-input');
    expect(container.querySelector('.ant-input-addon')?.textContent).toBe('https://');
    expect(container.querySelector('.ant-input-prefix')?.textContent).toBe('P');
    expect(container.querySelector('input')?.value).toBe('fixed');
    expect(container.querySelector('.ant-input-group-wrapper')?.textContent).toContain('.com');
  });

  it('renders textarea with count', () => {
    const { container } = render(() => <TextArea defaultValue="abc" showCount maxLength={10} />);
    expect(container.querySelector('textarea')?.value).toBe('abc');
    expect(container.querySelector('.ant-input-show-count')?.textContent).toBe('3 / 10');
  });
});

describe('Typography', () => {
  it('renders title/text/paragraph/link with modifiers and copyable', () => {
    const { container, getByRole } = render(() => (
      <>
        <Typography>
          <Title level={2}>Heading</Title>
          <Text strong type="success">
            Text
          </Text>
          <Paragraph ellipsis copyable>
            Paragraph content
          </Paragraph>
          <Typography.Link href="/docs" target="_blank">
            Docs
          </Typography.Link>
          <Typography.Link href="/blocked" disabled>
            Blocked
          </Typography.Link>
        </Typography>
      </>
    ));
    expect(container.querySelector('h2')?.className).toContain('ant-typography-title');
    expect(container.querySelector('h2')?.className).toContain('ant-typography-2');
    expect(container.querySelector('.ant-typography-text')?.className).toContain('ant-typography-success');
    expect(container.querySelector('.ant-typography-paragraph')?.className).toContain('ant-typography-ellipsis');
    const link = container.querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    const disabledLink = container.querySelector('a[aria-disabled="true"]')!;
    const disabledClick = new MouseEvent('click', { bubbles: true, cancelable: true });
    disabledLink.dispatchEvent(disabledClick);
    expect(disabledClick.defaultPrevented).toBe(true);
    expect(getByRole('button', { name: 'Copy' })).toBeTruthy();
  });
});

describe('Space / Flex / Divider', () => {
  it('renders Space children with gaps and split', () => {
    const { container } = render(() => (
      <Space split="|">
        <span>A</span>
        <span>B</span>
      </Space>
    ));
    const root = container.querySelector('.ant-space') as HTMLElement;
    expect(root.style.columnGap).toBe('8px');
    expect(container.querySelectorAll('.ant-space-item').length).toBe(2);
    expect(container.querySelector('.ant-space-split')?.textContent).toBe('|');
  });

  it('renders Flex with direction, gap and justify', () => {
    const { container } = render(() => (
      <Flex vertical gap="middle" justify="space-between" align="center">
        <div>1</div>
        <div>2</div>
      </Flex>
    ));
    const root = container.querySelector('.ant-flex') as HTMLElement;
    expect(root.className).toContain('ant-flex-vertical');
    expect(root.style.rowGap).toBe('16px');
    expect(root.style.justifyContent).toBe('space-between');
    expect(root.style.alignItems).toBe('center');
  });

  it('renders horizontal divider with text and vertical divider', () => {
    const { container } = render(() => (
      <>
        <Divider dashed orientation="left">
          Section
        </Divider>
        <Divider type="vertical" />
        <Divider
          orientation="start"
          orientationMargin={24}
          size="small"
          style={{ 'border-color': 'red' }}
        />
      </>
    ));
    const dividers = container.querySelectorAll('.ant-divider');
    expect(dividers[0].className).toContain('ant-divider-dashed');
    expect(dividers[0].className).toContain('ant-divider-with-text-start');
    expect(dividers[0].textContent).toBe('Section');
    expect(dividers[1].getAttribute('aria-orientation')).toBe('vertical');
    const styledDivider = dividers[2].getAttribute('style') ?? '';
    expect(styledDivider).toContain('border-color: red');
    expect(styledDivider).toContain('margin-inline-start: 24px');
    expect(styledDivider).toContain('margin-block:');
  });
});

describe('Layout', () => {
  it('renders layout sections and collapsible sider', () => {
    const onCollapse = vi.fn();
    const { container } = render(() => (
      <Layout>
        <Sider collapsible onCollapse={onCollapse}>
          Sider
        </Sider>
        <Layout>
          <Header>Header</Header>
          <Content>Content</Content>
          <Footer>Footer</Footer>
        </Layout>
      </Layout>
    ));
    expect(container.querySelector('.ant-layout')?.className).toContain('ant-layout-has-sider');
    expect(container.querySelector('.ant-layout-header')?.textContent).toBe('Header');
    expect(container.querySelector('.ant-layout-content')?.textContent).toBe('Content');
    expect(container.querySelector('.ant-layout-footer')?.textContent).toBe('Footer');
    const trigger = container.querySelector('.ant-layout-sider-trigger')!;
    fireEvent.click(trigger);
    expect(onCollapse).toHaveBeenCalledWith(true, 'clickTrigger');
  });
});

describe('App and locale', () => {
  it('provides message/notification/modal handles and switches locale', () => {
    let api: ReturnType<typeof useApp> | undefined;
    function Probe() {
      api = useApp();
      return <div>{api ? 'ready' : 'missing'}</div>;
    }

    const [locale] = createSignal(zhCN);
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider locale={locale() as any} theme={{ algorithm: darkAlgorithm }}>
          <App>
            <Probe />
            <Input allowClear placeholder="x" />
          </App>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(container.querySelector('.ant-app')).toBeTruthy();
    expect(api?.message).toBeTruthy();
    const handle = api!.message.success('ok');
    expect(handle.key).toMatch(/^antd-solid-app-/);
    expect(handle.destroy).toBeTypeOf('function');
    expect(container.querySelector('.ant-input-clear-icon')).toBeFalsy();

    // Clear icon label follows locale
    const { getByRole } = render(() => (
      <ConfigProvider locale={zhCN}>
        <Input allowClear defaultValue="hi" />
      </ConfigProvider>
    ));
    expect(getByRole('button', { name: '清除' })).toBeTruthy();
  });
});

describe('ConfigProvider theme switching', () => {
  it('changes button hash and CSS when switching dark mode at runtime', async () => {
    const [dark, setDark] = createSignal(false);
    const cache = createCache();
    const { getByRole } = render(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ algorithm: dark() ? darkAlgorithm : undefined }}>
          <Show when={!dark()} fallback={<Button type="primary">Dark</Button>}>
            <Button type="primary">Light</Button>
          </Show>
        </ConfigProvider>
      </StyleProvider>
    ));
    const lightClass = getByRole('button').className;
    expect(extractStyle(cache, true)).toContain('#ffffff');
    setDark(true);
    await Promise.resolve();
    const darkClass = getByRole('button').className;
    expect(darkClass).not.toBe(lightClass);
    expect(extractStyle(cache, true)).toContain('#141414');
  });

  it('supports nested ConfigProvider token inheritance and component overrides', () => {
    const cache = createCache();
    const { getByRole } = render(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ token: { borderRadius: 2, colorPrimary: '#00ff00' } }}>
          <ConfigProvider theme={{ components: { Button: { fontWeight: 700 } } }}>
            <Button>Nested</Button>
          </ConfigProvider>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(getByRole('button').className).toMatch(/css-/);
    const css = extractStyle(cache, true);
    expect(css).toContain('#00ff00');
    expect(css).toContain('font-weight:700');
  });
});
