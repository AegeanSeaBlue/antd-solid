import { createSignal, onSettled, Show, For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  Alert,
  App,
  Avatar,
  Badge,
  Button,
  Card,
  Carousel,
  Col,
  Collapse,
  ConfigProvider,
  Content,
  Descriptions,
  Divider,
  Empty,
  Flex,
  Footer,
  Header,
  Image,
  Input,
  Layout,
  Masonry,
  Progress,
  Result,
  Row,
  Sider,
  Skeleton,
  Space,
  Spin,
  Splitter,
  Tag,
  TextArea,
  Typography,
  Watermark,
  darkAlgorithm,
  defaultAlgorithm,
  enUS,
  useApp,
  useBreakpoint,
  useLocale,
  useToken,
  zhCN,
} from 'antd-solid';
import type { CarouselRef } from 'antd-solid';
import {
  InfoCircleOutlined,
  LoadingOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@antd-solid/icons';

export interface DemoItem {
  title: string;
  description?: string;
  code: string;
  render: () => JSX.Element;
}

const { Title, Text, Paragraph, Link } = Typography;

/* ------------------------------- Button ------------------------------- */

function ButtonTypesDemo() {
  return (
    <Space wrap>
      <Button type="primary">Primary</Button>
      <Button>Default</Button>
      <Button type="dashed">Dashed</Button>
      <Button type="text">Text</Button>
      <Button type="link">Link</Button>
      <Button type="primary" danger>
        Danger
      </Button>
      <Button danger>Danger Default</Button>
    </Space>
  );
}

function ButtonPresetDemo() {
  return (
    <Space wrap>
      <Button color="purple" variant="filled">
        Purple Filled
      </Button>
      <Button color="green" variant="outlined">
        Green Outlined
      </Button>
      <Button color="cyan" variant="solid">
        Cyan Solid
      </Button>
      <Button color="orange" variant="text">
        Orange Text
      </Button>
      <Button color="blue" variant="dashed">
        Blue Dashed
      </Button>
      <Button color="magenta" variant="link">
        Magenta Link
      </Button>
    </Space>
  );
}

function ButtonIconDemo() {
  const [loading, setLoading] = createSignal(false);
  return (
    <Space wrap align="center">
      <Button type="primary" icon={<SearchOutlined />}>
        搜索
      </Button>
      <Button icon={<PlusOutlined />} iconPlacement="end">
        添加在右侧
      </Button>
      <Button
        type="primary"
        loading={loading()}
        onClick={() => setLoading(!loading())}
      >
        {loading() ? '加载中…' : '点击切换 loading'}
      </Button>
      <Button type="primary" shape="round">
        Round
      </Button>
      <Button type="primary" shape="circle" icon={<SearchOutlined />} />
    </Space>
  );
}

function ButtonWaveDemo() {
  const [insertSpace, setInsertSpace] = createSignal(true);
  const [delayedLoading, setDelayedLoading] = createSignal(false);
  let delayedTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => {
    if (delayedTimer !== undefined) {
      clearTimeout(delayedTimer);
      delayedTimer = undefined;
    }
  });
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Button type="primary">点击看波纹</Button>
        <Button danger>Danger 波纹</Button>
        <Button type="dashed">Dashed 波纹</Button>
        <Button type="text">Text 无波纹</Button>
        <Button
          type="primary"
          loading={delayedLoading() ? { delay: 300 } : false}
          onClick={() => {
            setDelayedLoading(true);
            if (delayedTimer !== undefined) clearTimeout(delayedTimer);
            delayedTimer = setTimeout(() => {
              delayedTimer = undefined;
              setDelayedLoading(false);
            }, 1800);
          }}
        >
          {delayedLoading() ? '延迟 300ms 后 loading' : '点击测试延迟 loading'}
        </Button>
      </Space>
      <Space wrap align="center">
        <Button autoInsertSpace={insertSpace()}>确定</Button>
        <Button onClick={() => setInsertSpace(!insertSpace())}>
          autoInsertSpace: {String(insertSpace())}
        </Button>
        <Button type="primary" icon={<SearchOutlined />} iconPlacement="end">
          图标在右
        </Button>
        <Button href="https://example.com" target="_blank">
          链接按钮无波纹
        </Button>
        <Button href="https://example.com" disabled>
          禁用链接
        </Button>
      </Space>
    </Space>
  );
}

function ButtonSizeDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Button type="primary" size="large">
          Large
        </Button>
        <Button type="primary">Middle</Button>
        <Button type="primary" size="small">
          Small
        </Button>
      </Space>
      <Button type="primary" block>
        Block 占满整行
      </Button>
    </Space>
  );
}

/* -------------------------------- Input -------------------------------- */

function InputBasicDemo() {
  const [value, setValue] = createSignal('');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%', 'max-width': '380px' }}>
      <Input
        value={value()}
        onChange={(next) => setValue(next)}
        allowClear
        prefix={<InfoCircleOutlined />}
        placeholder="请输入你的名字"
      />
      <Show
        when={value()}
        fallback={
          <Text type="secondary">
            当前值：<Text code>(空)</Text>
          </Text>
        }
      >
        <Text type="success">
          当前值：<Text code>{value()}</Text>
        </Text>
      </Show>
    </Space>
  );
}

function InputAffixDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%', 'max-width': '420px' }}>
      <Input
        showCount
        maxLength={20}
        suffix={<SearchOutlined />}
        placeholder="最多 20 个字，带后缀图标"
      />
      <Input addonBefore="https://" addonAfter=".com" defaultValue="antd-solid" />
      <Input prefix="¥" suffix="RMB" placeholder="金额" status="warning" />
      <Input defaultValue="禁用状态" disabled prefix={<InfoCircleOutlined />} allowClear />
    </Space>
  );
}

function InputTextAreaDemo() {
  const [text, setText] = createSignal('');
  return (
    <div style={{ width: '100%', 'max-width': '460px' }}>
      <TextArea
        value={text()}
        onChange={(next) => setText(next)}
        rows={3}
        showCount
        maxLength={120}
        autoSize
        placeholder="多行输入，自动调整高度"
      />
    </div>
  );
}

/* ------------------------------ Typography ------------------------------ */

function TypographyBasicDemo() {
  return (
    <div>
      <Title level={2}>二级标题 Heading 2</Title>
      <Title level={4}>四级标题 Heading 4</Title>
      <Paragraph>
        普通段落，包含 <Text strong>加粗</Text>、<Text italic>斜体</Text>、
        <Text underline>下划线</Text>、<Text delete>删除线</Text>、
        <Text code>inline code</Text>、<Text mark>高亮标记</Text>、
        <Text keyboard>Ctrl + K</Text>。
      </Paragraph>
      <Space wrap>
        <Text type="secondary">Secondary</Text>
        <Text type="success">Success</Text>
        <Text type="warning">Warning</Text>
        <Text type="danger">Danger</Text>
        <Text disabled>Disabled</Text>
        <Link href="https://example.com" target="_blank">
          外部链接
        </Link>
      </Space>
    </div>
  );
}

function TypographyEllipsisDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%', 'max-width': '360px' }}>
      <Text ellipsis style={{ display: 'block', width: '280px' }}>
        这是一段很长的单行文本，用于演示超出宽度后的单行省略效果。
      </Text>
      <Paragraph ellipsis={{ rows: 2 }} style={{ width: '320px' }}>
        这是一段较长的多行文本，用于演示多行省略（line-clamp）效果。
        当文本超过两行时，超出的部分会被截断并显示省略号。
        这段文字继续补充一些内容，确保一定会超出两行的限制。
      </Paragraph>
    </Space>
  );
}

function TypographyActionDemo() {
  const [text, setText] = createSignal('点击右侧编辑图标修改这段文字，按 Enter 提交。');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Paragraph copyable>点击右侧图标即可复制这段文本。</Paragraph>
      <Paragraph
        editable={{
          maxLength: 60,
          onChange: (next) => setText(next),
        }}
      >
        {text()}
      </Paragraph>
      <Text type="secondary">编辑后的内容：{text()}</Text>
    </Space>
  );
}

/* --------------------------------- Space --------------------------------- */

function SpaceBasicDemo() {
  return (
    <Space>
      <Button type="primary">主要按钮</Button>
      <Button>次要按钮</Button>
      <Button>更多</Button>
    </Space>
  );
}

function SpaceVerticalDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Button block>垂直 1</Button>
      <Button block>垂直 2</Button>
      <Button block>垂直 3</Button>
    </Space>
  );
}

function SpaceSplitDemo() {
  return (
    <Space size="large" split={<Divider type="vertical" />}>
      <span>文本</span>
      <Button type="link">链接</Button>
      <span>其它</span>
    </Space>
  );
}

/* ---------------------------------- Flex --------------------------------- */

function FlexBetweenDemo() {
  return (
    <Flex justify="space-between" align="center" gap="middle" style={{ width: '100%' }}>
      <Text strong>antd-solid</Text>
      <Space>
        <Button size="small">取消</Button>
        <Button size="small" type="primary">
          保存
        </Button>
      </Space>
    </Flex>
  );
}

function FlexWrapDemo() {
  const items = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <Flex wrap gap="small" style={{ width: '100%' }}>
      <For each={items}>
        {(item) => (
          <Button color="blue" variant="filled" size="small">
            Item {item}
          </Button>
        )}
      </For>
    </Flex>
  );
}

function FlexVerticalDemo() {
  return (
    <Flex vertical gap="middle" component="nav" style={{ width: '100%' }}>
      <Button block>导航一</Button>
      <Button block>导航二</Button>
      <Button block type="primary">
        导航三
      </Button>
    </Flex>
  );
}

/* -------------------------------- Divider -------------------------------- */

function DividerBasicDemo() {
  return (
    <div>
      <Paragraph>第一段内容</Paragraph>
      <Divider />
      <Paragraph>默认分割线</Paragraph>
      <Divider dashed />
      <Paragraph>虚线分割线</Paragraph>
      <Divider orientation="left">左侧文字</Divider>
      <Divider orientation="right">右侧文字</Divider>
      <Divider orientation="start" orientationMargin={36}>
        起始文字（36px 边距）
      </Divider>
    </div>
  );
}

function DividerSizeDemo() {
  return (
    <div>
      <Paragraph>上方内容</Paragraph>
      <Divider size="large" plain>
        朴素样式 · large
      </Divider>
      <Paragraph>中间内容</Paragraph>
      <Divider size="small" />
      <Paragraph>下方内容</Paragraph>
    </div>
  );
}

function DividerVerticalDemo() {
  return (
    <Flex gap="middle" align="center">
      <span>左侧</span>
      <Divider type="vertical" />
      <span>中间</span>
      <Divider type="vertical" />
      <span>右侧</span>
    </Flex>
  );
}


/* ---------------------------------- Grid --------------------------------- */

function GridBasicDemo() {
  const cellStyle: JSX.CSSProperties = {
    padding: '10px 0',
    'text-align': 'center',
    'border-radius': '6px',
    background: 'rgba(22, 119, 255, 0.10)',
    border: '1px solid rgba(22, 119, 255, 0.25)',
  };
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Row gutter={[12, 12]}>
        <For each={[1, 2, 3, 4]}>
          {() => (
            <Col span={6}>
              <div style={cellStyle}>col-6</div>
            </Col>
          )}
        </For>
      </Row>
      <Row gutter={[12, 12]}>
        <Col span={8}>
          <div style={cellStyle}>col-8</div>
        </Col>
        <Col span={8} offset={8}>
          <div style={cellStyle}>col-8 offset-8</div>
        </Col>
      </Row>
    </Space>
  );
}

function GridResponsiveDemo() {
  const cellStyle: JSX.CSSProperties = {
    padding: '10px 8px',
    'text-align': 'center',
    'border-radius': '6px',
    background: 'rgba(22, 119, 255, 0.10)',
    border: '1px solid rgba(22, 119, 255, 0.25)',
    'font-size': '13px',
  };
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Row gutter={[12, { md: 20 }]} justify={{ md: 'center' }} align={{ xs: 'top', md: 'middle' }}>
        <Col xs={24} sm={12} md={{ span: 8, offset: 2 }}>
          <div style={cellStyle}>xs 24 / sm 12 / md 8 offset 2</div>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <div style={cellStyle}>响应式 span</div>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col flex="1 1 200px">
          <div style={cellStyle}>flex: 1 1 200px</div>
        </Col>
        <Col flex="auto">
          <div style={cellStyle}>flex: auto</div>
        </Col>
      </Row>
    </Space>
  );
}

function GridBreakpointDemo() {
  const screens = useBreakpoint();
  const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'] as const;
  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Space wrap>
        <For each={breakpoints}>
          {(bp) => {
            const active = () => !!screens()[bp];
            return (
              <span
                style={{
                  padding: '4px 10px',
                  'border-radius': '999px',
                  'font-size': '12px',
                  border: `1px solid ${active() ? '#1677ff' : 'rgba(128, 128, 128, 0.35)'}`,
                  background: active() ? 'rgba(22, 119, 255, 0.15)' : 'transparent',
                  color: active() ? '#1677ff' : 'inherit',
                }}
              >
                {bp}
              </span>
            );
          }}
        </For>
      </Space>
      <Text type="secondary">
        当前匹配：{breakpoints.filter((bp) => screens()[bp]).join(', ') || '—'}
      </Text>
    </Space>
  );
}

/* --------------------------------- Layout -------------------------------- */

function LayoutBasicDemo() {
  return (
    <Layout style={{ width: '100%' }}>
      <Header>Header · 页头</Header>
      <Content style={{ padding: '24px' }}>Content · 内容区域</Content>
      <Footer>Footer · 页脚</Footer>
    </Layout>
  );
}

function LayoutSiderDemo() {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <Layout style={{ width: '100%', overflow: 'hidden', 'border-radius': '10px' }}>
      <Sider
        collapsible
        collapsed={collapsed()}
        onCollapse={(next) => setCollapsed(next)}
        width={200}
        collapsedWidth={64}
      >
        <div
          style={{
            padding: '16px',
            color: 'rgba(255,255,255,0.85)',
            'white-space': 'nowrap',
            overflow: 'hidden',
          }}
        >
          {collapsed() ? 'Sider' : '侧边导航栏 Sider'}
        </div>
      </Sider>
      <Layout>
        <Header>Header</Header>
        <Content style={{ padding: '24px', 'min-height': '96px' }}>
          点击左侧触发器折叠 / 展开 Sider
        </Content>
        <Footer>Footer</Footer>
      </Layout>
    </Layout>
  );
}

function LayoutLightSiderDemo() {
  return (
    <Layout style={{ width: '100%', overflow: 'hidden', 'border-radius': '10px' }}>
      <Sider theme="light" width={160} collapsible>
        <div style={{ padding: '16px' }}>亮色 Sider</div>
      </Sider>
      <Layout>
        <Header>亮色主题</Header>
        <Content style={{ padding: '24px', 'min-height': '80px' }}>Content</Content>
      </Layout>
    </Layout>
  );
}


/* -------------------------------- Splitter ------------------------------- */

function SplitterBasicDemo() {
  return (
    <Splitter style={{ height: '180px', width: '100%' }}>
      <Splitter.Panel defaultSize="35%" style={{ padding: '16px' }}>
        <Text strong>左侧面板</Text>
        <Paragraph style={{ 'margin-top': '8px' }}>拖拽中间分隔条调整宽度。</Paragraph>
      </Splitter.Panel>
      <Splitter.Panel style={{ padding: '16px' }}>
        <Text strong>右侧面板</Text>
        <Paragraph style={{ 'margin-top': '8px' }}>默认剩余空间自动分配。</Paragraph>
      </Splitter.Panel>
    </Splitter>
  );
}

function SplitterVerticalDemo() {
  return (
    <Splitter orientation="vertical" style={{ height: '220px', width: '100%' }}>
      <Splitter.Panel defaultSize="45%" style={{ padding: '12px' }}>
        上方面板
      </Splitter.Panel>
      <Splitter.Panel style={{ padding: '12px' }}>下方面板</Splitter.Panel>
    </Splitter>
  );
}

function SplitterCollapseDemo() {
  const [collapsed, setCollapsed] = createSignal<boolean[]>([]);
  const [sizes, setSizes] = createSignal<number[]>([]);
  const [startCount, setStartCount] = createSignal(0);
  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Splitter
        lazy
        style={{ height: '190px', width: '100%' }}
        collapsible={{ start: true, end: true, showCollapsibleIcon: true, motion: true }}
        onResizeStart={() => setStartCount(startCount() + 1)}
        onResizeEnd={(next) => setSizes(next)}
        onCollapse={(nextCollapsed, nextSizes) => {
          setCollapsed(nextCollapsed);
          setSizes(nextSizes);
        }}
      >
        <Splitter.Panel defaultSize={120} min={80} collapsible style={{ padding: '12px' }}>
          面板 A（默认 120px）
        </Splitter.Panel>
        <Splitter.Panel min={100} collapsible style={{ padding: '12px' }}>
          面板 B · 拖拽时仅显示预览条，释放后提交尺寸。
        </Splitter.Panel>
      </Splitter>
      <Text type="secondary">
        拖拽开始 {startCount()} 次 · 折叠状态：
        {collapsed().length ? collapsed().map((item) => String(item)).join(' / ') : '—'} · 尺寸：
        {sizes().length ? sizes().join(' / ') : '—'}
      </Text>
    </Space>
  );
}

/* -------------------------------- Masonry -------------------------------- */

function masonryItemStyle(height: number): JSX.CSSProperties {
  return {
    height: `${height}px`,
    padding: '12px',
    'box-sizing': 'border-box',
    'border-radius': '8px',
    background: 'rgba(22, 119, 255, 0.10)',
    border: '1px solid rgba(22, 119, 255, 0.25)',
  };
}

function MasonryBasicDemo() {
  const heights = [84, 128, 64, 104, 148, 92, 72, 116, 88];
  const items = heights.map((height, index) => ({
    key: index,
    children: <div style={masonryItemStyle(height)}>Item {index + 1}</div>,
  }));
  return <Masonry columns={{ xs: 1, sm: 2, md: 3 }} gutter={[12, 12]} items={items} />;
}

function MasonryLayoutDemo() {
  const heights = [72, 108, 60, 96, 132, 84];
  const items = heights.map((height, index) => ({
    key: `layout-${index}`,
    children: <div style={masonryItemStyle(height)}>Item {index + 1}</div>,
  }));
  const [columns, setColumns] = createSignal(2);
  const [layoutInfo, setLayoutInfo] = createSignal('');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Button size="small" type="primary" onClick={() => setColumns(columns() === 2 ? 3 : 2)}>
          列数：{columns()}
        </Button>
        <Text type="secondary">onLayoutChange：{layoutInfo() || '等待测量…'}</Text>
      </Space>
      <Masonry
        columns={columns()}
        gutter={[12, 12]}
        items={items}
        onLayoutChange={(sortInfo) =>
          setLayoutInfo(sortInfo.map((item) => `${String(item.key)}:${item.column}`).join(' / '))
        }
      />
    </Space>
  );
}

function MasonryDynamicDemo() {
  const heights = [70, 110, 86, 124, 78, 102];
  const makeItem = (index: number, height: number) => ({
    key: `dynamic-${index}`,
    data: { height, label: index + 1 },
  });
  const [items, setItems] = createSignal(
    heights.slice(0, 4).map((height, index) => makeItem(index, height)),
  );
  let seq = 4;
  const add = () => {
    const height = heights[seq % heights.length];
    const next = makeItem(seq, height);
    seq += 1;
    setItems([...items(), next]);
  };
  const remove = () => setItems(items().slice(0, -1));
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space>
        <Button size="small" type="primary" onClick={add}>
          添加条目
        </Button>
        <Button size="small" danger onClick={remove}>
          移除最后一项
        </Button>
      </Space>
      <Masonry
        columns={{ xs: 1, sm: 2, md: 3 }}
        gutter={[12, 12]}
        items={items()}
        fresh
        itemRender={(info) => {
          const data = info.data as { height: number; label: number };
          return <div style={masonryItemStyle(data.height)}>Item {data.label}</div>;
        }}
      />
    </Space>
  );
}

/* ---------------------------------- App ---------------------------------- */

function AppProbe() {
  const { message } = useApp();
  const [info, setInfo] = createSignal('尚未调用');
  const trigger = () => {
    const handle = message.success('保存成功');
    setInfo(`message.success() → 占位句柄 key: ${handle.key}（真实浮层待 M3）`);
  };
  return (
    <Space direction="vertical" size="middle">
      <Button type="primary" onClick={trigger}>
        调用 message.success()
      </Button>
      <Text code>{info()}</Text>
    </Space>
  );
}

function AppBasicDemo() {
  return (
    <App style={{ padding: '8px' }}>
      <AppProbe />
    </App>
  );
}

/* ----------------------------- ConfigProvider ----------------------------- */

function TokenSurface(props: { children: JSX.Element }) {
  const token = useToken();
  return (
    <div
      style={{
        background: token().colorBgLayout,
        color: token().colorText,
        border: `1px solid ${token().colorBorderSecondary}`,
        'border-radius': '10px',
        padding: '16px',
        width: '100%',
      }}
    >
      {props.children}
      <div style={{ 'margin-top': '12px', 'font-size': '12px', opacity: 0.75 }}>
        <code>colorPrimary: {token().colorPrimary}</code>
        {' · '}
        <code>controlHeight: {token().controlHeight}px</code>
        {' · '}
        <code>colorBgContainer: {token().colorBgContainer}</code>
      </div>
    </div>
  );
}

function ConfigThemeDemo() {
  const [dark, setDark] = createSignal(false);
  const [primary, setPrimary] = createSignal('#1677ff');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap>
        <Button onClick={() => setDark(!dark())}>
          {dark() ? '☀ 切换亮色算法' : '☾ 切换暗色算法'}
        </Button>
        <Button onClick={() => setPrimary(primary() === '#1677ff' ? '#722ed1' : '#1677ff')}>
          主色：{primary() === '#1677ff' ? '拂晓蓝' : '酱紫'}
        </Button>
      </Space>
      <ConfigProvider
        theme={{
          inherit: false,
          algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
          token: { colorPrimary: primary(), borderRadius: 8 },
          components: { Button: { fontWeight: 600 } },
        }}
      >
        <TokenSurface>
          <Space wrap>
            <Button type="primary">主按钮</Button>
            <Button>默认按钮</Button>
            <Button type="primary" danger>
              危险按钮
            </Button>
            <Input placeholder="输入框" allowClear style={{ width: '180px' }} />
          </Space>
        </TokenSurface>
      </ConfigProvider>
    </Space>
  );
}

function ConfigSizeDemo() {
  const [size, setSize] = createSignal<'small' | 'middle' | 'large'>('middle');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap>
        <Button onClick={() => setSize('small')}>small</Button>
        <Button onClick={() => setSize('middle')}>middle</Button>
        <Button onClick={() => setSize('large')}>large</Button>
        <Text type="secondary">当前 componentSize：{size()}</Text>
      </Space>
      <ConfigProvider componentSize={size()}>
        <Space wrap>
          <Button type="primary">按钮</Button>
          <Button>按钮</Button>
          <Input placeholder="输入框" allowClear style={{ width: '200px' }} />
        </Space>
      </ConfigProvider>
    </Space>
  );
}

function LocaleProbe() {
  const locale = useLocale('Input', { clear: 'Clear' });
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Text>
        Input.clear 文案：<Text code>{locale().clear}</Text>
      </Text>
      <Input allowClear defaultValue="clear me" style={{ width: '220px' }} />
    </Space>
  );
}

function ConfigLocaleDemo() {
  const [zh, setZh] = createSignal(true);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Button onClick={() => setZh(!zh())}>{zh() ? '切换到 English' : '切换到中文'}</Button>
      <ConfigProvider locale={zh() ? zhCN : enUS}>
        <LocaleProbe />
      </ConfigProvider>
    </Space>
  );
}

/* ----------------------------- Data Display ----------------------------- */

function AvatarDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Avatar size="small">S</Avatar>
        <Avatar>M</Avatar>
        <Avatar size="large" shape="square">L</Avatar>
        <Avatar size={56} style={{ 'background-color': '#1677ff' }}>56</Avatar>
        <Avatar src="https://picsum.photos/seed/antd-solid-avatar/80/80" alt="avatar" />
        <Avatar icon={<span>★</span>} />
      </Space>
      <Avatar.Group max={{ count: 2 }} size="large">
        <Avatar style={{ 'background-color': '#1677ff' }}>A</Avatar>
        <Avatar style={{ 'background-color': '#52c41a' }}>B</Avatar>
        <Avatar style={{ 'background-color': '#faad14' }}>C</Avatar>
        <Avatar style={{ 'background-color': '#eb2f96' }}>D</Avatar>
      </Avatar.Group>
    </Space>
  );
}

function BadgeDemo() {
  const [count, setCount] = createSignal(5);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap size="large" align="center">
        <Badge count={count()}>
          <Avatar shape="square" icon={<span>♟</span>} />
        </Badge>
        <Badge count={0} showZero>
          <Avatar shape="square" icon={<span>0</span>} />
        </Badge>
        <Badge dot>
          <Avatar shape="square" icon={<span>·</span>} />
        </Badge>
        <Badge count={120} overflowCount={99}>
          <Avatar shape="square" icon={<span>+</span>} />
        </Badge>
        <Badge status="success" text="Success" />
        <Badge status="processing" text="Processing" />
        <Badge status="error" text="Error" />
        <Badge color="#722ed1" text="Custom" />
      </Space>
      <Space wrap>
        <Button size="small" onClick={() => setCount(count() + 1)}>增加 count</Button>
        <Button size="small" onClick={() => setCount(0)}>清零</Button>
        <span>当前 count：{count()}</span>
      </Space>
    </Space>
  );
}

function BadgeRibbonDemo() {
  return (
    <Space wrap size="middle" align="start">
      <Badge.Ribbon text="Hot">
        <Card title="默认位置" size="small" style={{ width: '200px' }}>
          卡片内容
        </Card>
      </Badge.Ribbon>
      <Badge.Ribbon text="New" placement="start" color="red">
        <Card title="起始位置" size="small" style={{ width: '200px' }}>
          卡片内容
        </Card>
      </Badge.Ribbon>
      <Badge.Ribbon text="Custom" color="#13c2c2">
        <Card title="自定义颜色" size="small" style={{ width: '200px' }}>
          卡片内容
        </Card>
      </Badge.Ribbon>
    </Space>
  );
}

const cardTabContent = (key: string) =>
  key === '1' ? 'Tab 1 的内容区域' : key === '2' ? 'Tab 2 的内容区域' : 'Tab 3 的内容区域';

function CardDemo() {
  const [tab, setTab] = createSignal('1');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card
        title="Card Title"
        extra={<a href="#components/card">More</a>}
        hoverable
        actions={[<span>Action 1</span>, <span>Action 2</span>, <span>Action 3</span>]}
        cover={<img alt="cover" src="https://picsum.photos/seed/antd-solid-card/720/240" />}
      >
        <Card.Meta
          avatar={<Avatar>M</Avatar>}
          title="Card Meta"
          description="支持 Title / Extra / Cover / Actions / Meta 等组合。"
        />
      </Card>
      <Card title="Grid Card">
        <Card.Grid>Grid 1</Card.Grid>
        <Card.Grid>Grid 2</Card.Grid>
        <Card.Grid hoverable={false}>Grid 3（不可悬浮）</Card.Grid>
      </Card>
      <Card
        title="Tabs Card"
        tabList={[
          { key: '1', tab: 'Tab 1' },
          { key: '2', tab: 'Tab 2' },
          { key: '3', tab: 'Tab 3', disabled: true },
        ]}
        activeTabKey={tab()}
        onTabChange={setTab}
        tabBarExtraContent={<Button size="small">Extra</Button>}
      >
        {cardTabContent(tab())}
      </Card>
    </Space>
  );
}

function TagDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap>
        <Tag>Default</Tag>
        <Tag color="success">Success</Tag>
        <Tag color="processing" variant="outlined">Processing</Tag>
        <Tag color="warning" variant="solid">Warning Solid</Tag>
        <Tag color="blue">Blue</Tag>
        <Tag color="purple-inverse">Purple Inverse</Tag>
        <Tag color="#eb2f96">Custom</Tag>
        <Tag closable>Closable</Tag>
        <Tag closable disabled>Disabled</Tag>
        <Tag href="https://example.com" target="_blank">Link</Tag>
      </Space>
    </Space>
  );
}

function TagCheckableDemo() {
  const [tags, setTags] = createSignal<string[]>(['movie']);
  const options = [
    { value: 'movie', label: 'Movie' },
    { value: 'music', label: 'Music' },
    { value: 'sport', label: 'Sport' },
    { value: 'game', label: 'Game', disabled: true },
  ];
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Tag.CheckableTagGroup
        multiple
        options={options}
        value={tags()}
        onChange={(value) => setTags(Array.isArray(value) ? value : [])}
      />
      <Tag.CheckableTagGroup
        defaultValue="movie"
        options={options.slice(0, 3)}
        onChange={(value) => console.log('single', value)}
      />
      <Text type="secondary">已选择：{tags().join(', ') || '无'}</Text>
    </Space>
  );
}

function EmptyDemo() {
  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Empty description="暂无数据">
        <Button type="primary">立即创建</Button>
      </Empty>
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={false} />
      <Empty
        image="https://picsum.photos/seed/antd-solid-empty/120/120"
        description="自定义图片"
      />
    </Space>
  );
}

function DescriptionsDemo() {
  const [bordered, setBordered] = createSignal(true);
  const [vertical, setVertical] = createSignal(false);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap>
        <Button size="small" onClick={() => setBordered(!bordered())}>
          bordered: {String(bordered())}
        </Button>
        <Button size="small" onClick={() => setVertical(!vertical())}>
          layout: {vertical() ? 'vertical' : 'horizontal'}
        </Button>
      </Space>
      <Descriptions
        title="User Info"
        extra={<Button size="small">Edit</Button>}
        column={3}
        bordered={bordered()}
        layout={vertical() ? 'vertical' : 'horizontal'}
        items={[
          { key: 'name', label: 'Name', children: 'Solid' },
          { key: 'age', label: 'Age', children: 2 },
          { key: 'addr', label: 'Address', children: 'Earth', span: 2 },
          { key: 'remark', label: 'Remark', children: '占满整行', span: 'filled' },
        ]}
      />
    </Space>
  );
}

function CollapseDemo() {
  const [keys, setKeys] = createSignal<string[]>(['1']);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Collapse
        activeKey={keys()}
        onChange={(next) => setKeys(next)}
        items={[
          { key: '1', label: 'Panel 1', children: 'Panel 1 内容' },
          { key: '2', label: 'Panel 2', children: 'Panel 2 内容', extra: 'extra' },
          { key: '3', label: 'Disabled Panel', children: '不可展开', disabled: true },
        ]}
      />
      <Text type="secondary">当前展开：{keys().join(', ') || '无'}</Text>
    </Space>
  );
}

function CollapseExtraDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Collapse
        accordion
        ghost
        expandIconPlacement="end"
        defaultActiveKey={['a']}
        items={[
          { key: 'a', label: 'Ghost Accordion A', children: '只允许同时展开一项。' },
          { key: 'b', label: 'Ghost Accordion B', children: '图标位于右侧。' },
        ]}
      />
      <Collapse bordered={false} size="small" defaultActiveKey={['x']}>
        <Collapse.Panel key="x" header="Borderless Small">
          Panel 内容
        </Collapse.Panel>
      </Collapse>
    </Space>
  );
}

const demoImages = [
  'https://picsum.photos/seed/antd-solid-img-1/720/420',
  'https://picsum.photos/seed/antd-solid-img-2/720/420',
  'https://picsum.photos/seed/antd-solid-img-3/720/420',
];

function ImageDemo() {
  const [current, setCurrent] = createSignal(0);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap size="middle">
        <Image
          src={demoImages[0]}
          alt="single"
          width={220}
          preview={{ onOpenChange: (open) => console.log('open', open) }}
        />
        <Image
          src="https://example.com/broken.png"
          alt="broken"
          width={120}
          height={120}
          fallback={demoImages[1]}
        />
      </Space>
      <Image.PreviewGroup preview={{ onChange: (next) => setCurrent(next) }}>
        <Space wrap size="middle">
          <Image src={demoImages[0]} alt="group 1" width={160} />
          <Image src={demoImages[1]} alt="group 2" width={160} />
          <Image src={demoImages[2]} alt="group 3" width={160} />
        </Space>
      </Image.PreviewGroup>
      <Text type="secondary">分组当前索引：{current()}</Text>
    </Space>
  );
}

const carouselSlides = [
  { title: 'Slide 1', color: '#1677ff' },
  { title: 'Slide 2', color: '#52c41a' },
  { title: 'Slide 3', color: '#fa8c16' },
  { title: 'Slide 4', color: '#eb2f96' },
];

function CarouselDemo() {
  return (
    <Carousel arrows autoplay autoplaySpeed={3000} dots={{ className: 'demo-carousel-dots' }}>
      <For each={carouselSlides}>
        {(slide) => (
          <div
            style={{
              height: '180px',
              display: 'flex',
              'align-items': 'center',
              'justify-content': 'center',
              color: '#fff',
              'font-size': '24px',
              'font-weight': 600,
              background: slide.color,
            }}
          >
            {slide.title}
          </div>
        )}
      </For>
    </Carousel>
  );
}

function CarouselVerticalDemo() {
  let api: CarouselRef | undefined;
  const [index, setIndex] = createSignal(0);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Carousel
        vertical
        dotPlacement="start"
        arrows
        dots={false}
        effect="fade"
        ref={(next) => (api = next)}
        afterChange={setIndex}
      >
        <For each={carouselSlides}>
          {(slide) => (
            <div
              style={{
                height: '180px',
                display: 'flex',
                'align-items': 'center',
                'justify-content': 'center',
                color: '#fff',
                'font-size': '24px',
                'font-weight': 600,
                background: slide.color,
              }}
            >
              {slide.title}
            </div>
          )}
        </For>
      </Carousel>
      <Space wrap>
        <Button size="small" onClick={() => api?.prev()}>Prev</Button>
        <Button size="small" onClick={() => api?.next()}>Next</Button>
        <Button size="small" onClick={() => api?.goTo(0, true)}>goTo(0)</Button>
        <Text type="secondary">当前索引：{index()}</Text>
      </Space>
    </Space>
  );
}


/* ------------------------------- Feedback ------------------------------- */

function AlertDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Alert type="success" title="Success Text" />
      <Alert type="info" title="Info Text" description="带描述的提示信息。" showIcon />
      <Alert type="warning" title="Warning Filled" variant="filled" showIcon />
      <Alert
        type="error"
        title="Error Text"
        showIcon
        action={
          <Button size="small" danger>
            重试
          </Button>
        }
        closable={{ onClose: () => console.log('alert closed') }}
      />
      <Alert banner title="Banner 顶部公告" closable />
      <Alert
        type="info"
        title="自定义图标与语义插槽"
        icon={<InfoCircleOutlined />}
        showIcon
        classNames={{ root: 'demo-alert-root', title: 'demo-alert-title' }}
        styles={{ root: { 'border-radius': '12px' }, title: { 'font-weight': 600 } }}
      />
    </Space>
  );
}

function AlertClosableDemo() {
  const [visible, setVisible] = createSignal(true);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Button size="small" onClick={() => setVisible(true)}>
        重新显示
      </Button>
      <Show when={visible()}>
        <Alert
          type="warning"
          title="可关闭并带回调"
          description="关闭时触发 onClose，动画结束后触发 afterClose。"
          showIcon
          closable={{
            onClose: () => console.log('onClose'),
            afterClose: () => {
              console.log('afterClose');
              setVisible(false);
            },
          }}
        />
      </Show>
      <Alert title="自定义关闭图标" closable={{ closeIcon: <span>收起</span> }} />
      <Alert title="禁用关闭按钮" closable={{ disabled: true }} />
      <Alert.ErrorBoundary title="子组件异常时回退" description="Alert.ErrorBoundary 捕获渲染错误">
        <Alert type="success" title="正常子组件" />
      </Alert.ErrorBoundary>
    </Space>
  );
}

function ProgressLineDemo() {
  const [percent, setPercent] = createSignal(40);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap>
        <Button size="small" onClick={() => setPercent(Math.max(0, percent() - 10))}>
          -10
        </Button>
        <Button size="small" onClick={() => setPercent(Math.min(100, percent() + 10))}>
          +10
        </Button>
        <Button size="small" onClick={() => setPercent(100)}>
          100%
        </Button>
      </Space>
      <Progress percent={percent()} />
      <Progress percent={percent()} status="active" />
      <Progress percent={percent()} strokeColor={{ from: '#108ee9', to: '#87d068' }} />
      <Progress percent={percent()} success={{ percent: 80 }} />
      <Progress percent={percent()} percentPosition={{ align: 'start', type: 'inner' }} />
      <Progress percent={percent()} size="small" showInfo={false} railColor="#f0f0f0" />
      <Progress percent={percent()} format={(p) => `${p} / 100`} />
    </Space>
  );
}

function ProgressCircleDemo() {
  const [percent, setPercent] = createSignal(65);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Progress type="circle" percent={percent()} size={96} />
        <Progress
          type="dashboard"
          percent={percent()}
          size={120}
          gapDegree={90}
          gapPlacement="bottom"
        />
        <Progress
          type="circle"
          percent={percent()}
          size={96}
          strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
        />
        <Progress type="circle" percent={percent()} size={56} strokeWidth={8} />
        <Progress type="circle" percent={percent()} size={16} />
      </Space>
      <Space wrap align="center">
        <Progress percent={percent()} steps={6} />
        <Progress percent={percent()} steps={{ count: 5, gap: 4 }} size="small" />
      </Space>
      <div>
        <Button size="small" onClick={() => setPercent(percent() >= 100 ? 10 : percent() + 15)}>
          调整进度
        </Button>
      </div>
    </Space>
  );
}

function ResultDemo() {
  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Result
        status="success"
        title="操作成功"
        subTitle="订单号：2017182818828182881，预计 10 分钟内送达"
        extra={<Button type="primary">返回列表</Button>}
      />
      <Result
        status="404"
        title="404"
        subTitle="抱歉，你访问的页面不存在。"
        extra={<Button>返回首页</Button>}
      />
      <Result
        status="warning"
        title="存在风险操作"
        extra={
          <Space>
            <Button>忽略</Button>
            <Button type="primary">继续</Button>
          </Space>
        }
      >
        <Text>children 会渲染在带背景的 body 内容区中。</Text>
      </Result>
    </Space>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = createSignal(true);
  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Button size="small" onClick={() => setLoading(!loading())}>
          {loading() ? '显示真实内容' : '显示骨架屏'}
        </Button>
      </div>
      <Skeleton
        loading={loading()}
        active
        avatar
        paragraph={{ rows: 3 }}
        classNames={{ root: 'demo-skeleton-root' }}
        styles={{ title: { height: '24px' } }}
      >
        <Card size="small" title="真实内容">
          加载完成后的内容，通过 loading 在骨架屏与真实内容间切换。
        </Card>
      </Skeleton>
      <Skeleton
        active
        round
        title={{ width: '60%' }}
        paragraph={{ rows: 3, width: ['100%', '100%', '75%'] }}
      />
    </Space>
  );
}

function SkeletonElementDemo() {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Skeleton.Button active />
        <Skeleton.Button active shape="round" size="large" />
        <Skeleton.Button shape="circle" />
        <Skeleton.Avatar active />
        <Skeleton.Avatar active shape="square" size="small" />
        <Skeleton.Input active />
        <Skeleton.Input active size="large" block style={{ width: '180px' }} />
      </Space>
      <Space wrap align="center">
        <Skeleton.Image active />
        <Skeleton.Node active style={{ width: '160px', height: '48px' }}>
          <SearchOutlined style={{ 'font-size': '20px', color: '#bfbfbf' }} />
        </Skeleton.Node>
      </Space>
    </Space>
  );
}

function SpinDemo() {
  const [spinning, setSpinning] = createSignal(true);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Button size="small" onClick={() => setSpinning(!spinning())}>
          {spinning() ? '停止加载' : '开始加载'}
        </Button>
        <Spin spinning={spinning()} delay={300} description="延迟 300ms" />
        <Spin size="small" />
        <Spin size="large" />
        <Spin indicator={<LoadingOutlined spin style={{ 'font-size': '28px' }} />} />
      </Space>
      <Spin spinning={spinning()} description="内容加载中">
        <Card size="small" title="被包裹的内容">
          Spin 会在内容上方添加半透明遮罩并禁用交互。
        </Card>
      </Spin>
    </Space>
  );
}

function SpinPercentDemo() {
  const [spinning, setSpinning] = createSignal(true);
  const [percent, setPercent] = createSignal(35);
  const [fullscreen, setFullscreen] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  });
  const openFullscreen = () => {
    setFullscreen(true);
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      setFullscreen(false);
      timer = undefined;
    }, 1600);
  };
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Space wrap align="center">
        <Button size="small" onClick={() => setSpinning(!spinning())}>
          切换 spinning
        </Button>
        <Button size="small" onClick={() => setPercent(Math.min(100, percent() + 10))}>
          percent +10
        </Button>
        <Button size="small" onClick={openFullscreen}>
          全屏加载 1.6s
        </Button>
        <Spin percent={percent()} description={`${percent()}%`} />
        <Spin percent="auto" spinning={spinning()} description="auto" />
      </Space>
      <Spin fullscreen spinning={fullscreen()} description="全屏加载中..." />
    </Space>
  );
}

const demoWatermarkImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><circle cx="32" cy="30" r="18" fill="rgba(22,119,255,0.25)"/><text x="56" y="36" font-size="14" fill="rgba(0,0,0,0.35)">DEMO</text></svg>',
)}`;

function WatermarkDemo() {
  const [text, setText] = createSignal('Ant Design Solid');
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <div>
        <Button
          size="small"
          onClick={() => setText(text() === 'Ant Design Solid' ? '内部资料 请勿外传' : 'Ant Design Solid')}
        >
          切换水印文案
        </Button>
      </div>
      <Watermark
        content={text()}
        font={{ fontSize: 16, color: 'rgba(0,0,0,0.18)' }}
        gap={[80, 80]}
        offset={[10, 10]}
        rotate={-22}
      >
        <div
          style={{
            height: '220px',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'center',
            background: '#fafafa',
          }}
        >
          文本水印区域
        </div>
      </Watermark>
    </Space>
  );
}

function WatermarkExtraDemo() {
  const [removed, setRemoved] = createSignal(0);
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Watermark
        content={[
          {
            text: '多行水印',
            font: { fontSize: 18, fontWeight: 600, color: 'rgba(22,119,255,0.22)' },
          },
          { text: 'Solid 2', font: { fontSize: 12, color: 'rgba(0,0,0,0.16)' } },
        ]}
        gap={[100, 100]}
        zIndex={10}
        onRemove={() => setRemoved(removed() + 1)}
      >
        <div
          style={{
            height: '180px',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'center',
            background: '#fafafa',
          }}
        >
          多行文本与逐行字体覆盖
        </div>
      </Watermark>
      <Watermark
        image={demoWatermarkImage}
        width={120}
        height={60}
        gap={[60, 60]}
        rotate={-15}
      >
        <div
          style={{
            height: '160px',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'center',
            background: '#fafafa',
          }}
        >
          图片水印
        </div>
      </Watermark>
      <Text type="secondary">onRemove 触发次数：{removed()}</Text>
    </Space>
  );
}

/* --------------------------------- Registry -------------------------------- */

export const DEMOS: Record<string, DemoItem[]> = {
  'components/button': [
    {
      title: '按钮类型',
      description: '通过 `type` 设置 primary / default / dashed / text / link，配合 `danger`。',
      code: `<Space wrap>
  <Button type="primary">Primary</Button>
  <Button>Default</Button>
  <Button type="dashed">Dashed</Button>
  <Button type="text">Text</Button>
  <Button type="link">Link</Button>
  <Button type="primary" danger>Danger</Button>
</Space>`,
      render: () => <ButtonTypesDemo />,
    },
    {
      title: 'Preset 与变体',
      description: '`variant` + `color` 自由组合，13 个预设色全部可用。',
      code: `<Space wrap>
  <Button color="purple" variant="filled">Purple Filled</Button>
  <Button color="green" variant="outlined">Green Outlined</Button>
  <Button color="cyan" variant="solid">Cyan Solid</Button>
  <Button color="orange" variant="text">Orange Text</Button>
  <Button color="blue" variant="dashed">Blue Dashed</Button>
</Space>`,
      render: () => <ButtonPresetDemo />,
    },
    {
      title: '图标、形状与加载',
      description: '支持 `icon`、`iconPlacement`、`shape`、`loading`。',
      code: `const [loading, setLoading] = createSignal(false);

<Space wrap align="center">
  <Button type="primary" icon={<SearchOutlined />}>搜索</Button>
  <Button icon={<PlusOutlined />} iconPlacement="end">添加在右侧</Button>
  <Button type="primary" loading={loading()} onClick={() => setLoading(!loading())}>
    {loading() ? '加载中…' : '点击切换 loading'}
  </Button>
  <Button type="primary" shape="round">Round</Button>
  <Button type="primary" shape="circle" icon={<SearchOutlined />} />
</Space>`,
      render: () => <ButtonIconDemo />,
    },
    {
      title: 'Wave 波纹、中文间距与延迟 loading',
      description:
        '点击按钮播放 antd 同款 Wave 波纹；`autoInsertSpace` 默认在两个汉字间插入空格；`loading` 支持 `{ delay, icon }`。',
      code: `const [insertSpace, setInsertSpace] = createSignal(true);
const [delayedLoading, setDelayedLoading] = createSignal(false);

<Space direction="vertical" size="middle">
  <Space wrap>
    <Button type="primary">点击看波纹</Button>
    <Button danger>Danger 波纹</Button>
    <Button type="text">Text 无波纹</Button>
    <Button
      type="primary"
      loading={delayedLoading() ? { delay: 300 } : false}
      onClick={() => {
        setDelayedLoading(true);
        setTimeout(() => setDelayedLoading(false), 1800);
      }}
    >
      {delayedLoading() ? '延迟 300ms 后 loading' : '点击测试延迟 loading'}
    </Button>
  </Space>
  <Space wrap>
    <Button autoInsertSpace={insertSpace()}>确定</Button>
    <Button onClick={() => setInsertSpace(!insertSpace())}>
      autoInsertSpace: {String(insertSpace())}
    </Button>
    <Button type="primary" icon={<SearchOutlined />} iconPlacement="end">图标在右</Button>
    <Button href="https://example.com" target="_blank">链接按钮无波纹</Button>
    <Button href="https://example.com" disabled>禁用链接</Button>
  </Space>
</Space>`,
      render: () => <ButtonWaveDemo />,
    },
    {
      title: '尺寸与块级按钮',
      description: '`size` 支持 large / middle / small，`block` 占满整行。',
      code: `<Space direction="vertical" size="middle" style={{ width: '100%' }}>
  <Space wrap align="center">
    <Button type="primary" size="large">Large</Button>
    <Button type="primary">Middle</Button>
    <Button type="primary" size="small">Small</Button>
  </Space>
  <Button type="primary" block>Block 占满整行</Button>
</Space>`,
      render: () => <ButtonSizeDemo />,
    },
  ],
  'components/input': [
    {
      title: '受控输入与清除',
      description: 'Solid 信号驱动 `value`，`onChange(value, event)` 语义回调。',
      code: `const [value, setValue] = createSignal('');

<Space direction="vertical" size="middle" style={{ width: '100%', 'max-width': '380px' }}>
  <Input
    value={value()}
    onChange={(next) => setValue(next)}
    allowClear
    prefix={<InfoCircleOutlined />}
    placeholder="请输入你的名字"
  />
  <Text type="success">当前值：<Text code>{value() || '(空)'}</Text></Text>
</Space>`,
      render: () => <InputBasicDemo />,
    },
    {
      title: '前缀 / 后缀 / 标签 / 状态',
      description: '`showCount`、`maxLength`、`prefix`、`suffix`、`addonBefore`、`addonAfter`、`status`。',
      code: `<Input showCount maxLength={20} suffix={<SearchOutlined />} placeholder="最多 20 个字" />
<Input addonBefore="https://" addonAfter=".com" defaultValue="antd-solid" />
<Input prefix="¥" suffix="RMB" placeholder="金额" status="warning" />
<Input defaultValue="禁用状态" disabled prefix={<InfoCircleOutlined />} allowClear />`,
      render: () => <InputAffixDemo />,
    },
    {
      title: '多行输入 TextArea',
      description: '`TextArea` 支持 `showCount`、`maxLength`、`autoSize`。',
      code: `const [text, setText] = createSignal('');

<TextArea
  value={text()}
  onChange={(next) => setText(next)}
  rows={3}
  showCount
  maxLength={120}
  autoSize
  placeholder="多行输入，自动调整高度"
/>`,
      render: () => <InputTextAreaDemo />,
    },
  ],
  'components/typography': [
    {
      title: '基础排版',
      description: 'Title / Text / Paragraph / Link 与语义色、装饰样式。',
      code: `<Title level={2}>二级标题 Heading 2</Title>
<Paragraph>
  普通段落，包含 <Text strong>加粗</Text>、<Text code>inline code</Text>、
  <Text mark>高亮标记</Text>。
</Paragraph>
<Space wrap>
  <Text type="secondary">Secondary</Text>
  <Text type="success">Success</Text>
  <Text type="danger">Danger</Text>
  <Link href="https://example.com" target="_blank">外部链接</Link>
</Space>`,
      render: () => <TypographyBasicDemo />,
    },
    {
      title: '单行与多行省略',
      description: '`ellipsis` 或 `ellipsis={{ rows: 2 }}`。',
      code: `<Text ellipsis style={{ display: 'block', width: '280px' }}>
  这是一段很长的单行文本，用于演示超出宽度后的单行省略效果。
</Text>

<Paragraph ellipsis={{ rows: 2 }} style={{ width: '320px' }}>
  这是一段较长的多行文本，用于演示多行省略（line-clamp）效果。
</Paragraph>`,
      render: () => <TypographyEllipsisDemo />,
    },
    {
      title: '可复制与可编辑',
      description: '`copyable` 使用 Clipboard API，`editable` 支持 Enter 提交 / Esc 取消。',
      code: `const [text, setText] = createSignal('点击右侧编辑图标修改这段文字，按 Enter 提交。');

<Paragraph copyable>点击右侧图标即可复制这段文本。</Paragraph>
<Paragraph editable={{ maxLength: 60, onChange: setText }}>
  {text()}
</Paragraph>`,
      render: () => <TypographyActionDemo />,
    },
  ],
  'components/space': [
    {
      title: '水平间距',
      description: '默认水平排列，`size` 默认 small。',
      code: `<Space>
  <Button type="primary">主要按钮</Button>
  <Button>次要按钮</Button>
  <Button>更多</Button>
</Space>`,
      render: () => <SpaceBasicDemo />,
    },
    {
      title: '垂直间距',
      description: '`direction="vertical"` + `size="middle"`。',
      code: `<Space direction="vertical" size="middle" style={{ width: '100%' }}>
  <Button block>垂直 1</Button>
  <Button block>垂直 2</Button>
  <Button block>垂直 3</Button>
</Space>`,
      render: () => <SpaceVerticalDemo />,
    },
    {
      title: '分隔符',
      description: '`split` 在相邻项之间插入自定义分隔节点。',
      code: `<Space size="large" split={<Divider type="vertical" />}>
  <span>文本</span>
  <Button type="link">链接</Button>
  <span>其它</span>
</Space>`,
      render: () => <SpaceSplitDemo />,
    },
  ],
  'components/flex': [
    {
      title: '两端对齐',
      description: '`justify="space-between"` 与 `align="center"`。',
      code: `<Flex justify="space-between" align="center" gap="middle" style={{ width: '100%' }}>
  <Text strong>antd-solid</Text>
  <Space>
    <Button size="small">取消</Button>
    <Button size="small" type="primary">保存</Button>
  </Space>
</Flex>`,
      render: () => <FlexBetweenDemo />,
    },
    {
      title: '自动换行 + gap',
      description: '`wrap` 与 `gap="small"` 自动处理行列间距。',
      code: `<Flex wrap gap="small" style={{ width: '100%' }}>
  <For each={[1, 2, 3, 4, 5, 6, 7, 8]}>
    {(item) => <Button color="blue" variant="filled" size="small">Item {item}</Button>}
  </For>
</Flex>`,
      render: () => <FlexWrapDemo />,
    },
    {
      title: '垂直方向与自定义标签',
      description: '`vertical`、`gap` 与 `component="nav"`。',
      code: `<Flex vertical gap="middle" component="nav" style={{ width: '100%' }}>
  <Button block>导航一</Button>
  <Button block>导航二</Button>
  <Button block type="primary">导航三</Button>
</Flex>`,
      render: () => <FlexVerticalDemo />,
    },
  ],
  'components/divider': [
    {
      title: '文字与位置',
      description: '`orientation` 支持 left / right / start / end / center，`orientationMargin` 控制边距。',
      code: `<Divider />
<Divider dashed />
<Divider orientation="left">左侧文字</Divider>
<Divider orientation="right">右侧文字</Divider>
<Divider orientation="start" orientationMargin={36}>起始文字（36px 边距）</Divider>`,
      render: () => <DividerBasicDemo />,
    },
    {
      title: '尺寸与朴素样式',
      description: '`size` 控制上下间距，`plain` 使用正文色。',
      code: `<Divider size="large" plain>朴素样式 · large</Divider>
<Divider size="small" />`,
      render: () => <DividerSizeDemo />,
    },
    {
      title: '垂直分割线',
      description: '`type="vertical"` 用于行内分隔。',
      code: `<Flex gap="middle" align="center">
  <span>左侧</span>
  <Divider type="vertical" />
  <span>中间</span>
  <Divider type="vertical" />
  <span>右侧</span>
</Flex>`,
      render: () => <DividerVerticalDemo />,
    },
  ],
  'components/grid': [
    {
      title: '基础栅格',
      description: '24 栅格系统、`gutter` 间距、`span` 与 `offset`。',
      code: `<Row gutter={[12, 12]}>
  <For each={[1, 2, 3, 4]}>
    {() => (
      <Col span={6}>
        <div>col-6</div>
      </Col>
    )}
  </For>
</Row>
<Row gutter={[12, 12]}>
  <Col span={8}>col-8</Col>
  <Col span={8} offset={8}>col-8 offset-8</Col>
</Row>`,
      render: () => <GridBasicDemo />,
    },
    {
      title: '响应式布局与 flex',
      description: '`xs` / `sm` / `md` 断点属性、响应式 `gutter` / `justify` / `align` 与 `flex`。',
      code: `<Row gutter={[12, { md: 20 }]} justify={{ md: 'center' }} align={{ xs: 'top', md: 'middle' }}>
  <Col xs={24} sm={12} md={{ span: 8, offset: 2 }}>xs 24 / sm 12 / md 8 offset 2</Col>
  <Col xs={24} sm={12} md={8}>响应式 span</Col>
</Row>
<Row gutter={16}>
  <Col flex="1 1 200px">flex: 1 1 200px</Col>
  <Col flex="auto">flex: auto</Col>
</Row>`,
      render: () => <GridResponsiveDemo />,
    },
    {
      title: 'useBreakpoint 响应式断点',
      description: '返回访问器 `screens()`；SSR/首帧安全，客户端自动订阅 `matchMedia`。',
      code: `const screens = useBreakpoint();
const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'] as const;

<Space wrap>
  <For each={breakpoints}>
    {(bp) => (
      <span style={{ color: screens()[bp] ? '#1677ff' : 'inherit' }}>{bp}</span>
    )}
  </For>
</Space>`,
      render: () => <GridBreakpointDemo />,
    },
  ],
  'components/layout': [
    {
      title: '上中下布局',
      description: 'Header / Content / Footer 基础页面结构。',
      code: `<Layout style={{ width: '100%' }}>
  <Header>Header · 页头</Header>
  <Content style={{ padding: '24px' }}>Content · 内容区域</Content>
  <Footer>Footer · 页脚</Footer>
</Layout>`,
      render: () => <LayoutBasicDemo />,
    },
    {
      title: '侧边栏与可折叠 Sider',
      description: '受控折叠，`onCollapse(next, "clickTrigger")`，自动为 Layout 添加 has-sider。',
      code: `const [collapsed, setCollapsed] = createSignal(false);

<Layout>
  <Sider
    collapsible
    collapsed={collapsed()}
    onCollapse={(next) => setCollapsed(next)}
    width={200}
    collapsedWidth={64}
  >
    侧边导航栏
  </Sider>
  <Layout>
    <Header>Header</Header>
    <Content style={{ padding: '24px' }}>点击左侧触发器折叠 / 展开 Sider</Content>
    <Footer>Footer</Footer>
  </Layout>
</Layout>`,
      render: () => <LayoutSiderDemo />,
    },
    {
      title: '亮色 Sider',
      description: '`theme="light"` 使用容器背景色。',
      code: `<Sider theme="light" width={160} collapsible>亮色 Sider</Sider>`,
      render: () => <LayoutLightSiderDemo />,
    },
  ],
  'components/splitter': [
    {
      title: '基础水平分割',
      description: '`Splitter.Panel` 组合，支持 `defaultSize` 百分比/像素与拖拽调整。',
      code: `<Splitter style={{ height: '180px', width: '100%' }}>
  <Splitter.Panel defaultSize="35%">左侧面板</Splitter.Panel>
  <Splitter.Panel>右侧面板</Splitter.Panel>
</Splitter>`,
      render: () => <SplitterBasicDemo />,
    },
    {
      title: '垂直方向',
      description: '`orientation="vertical"` 上下分割面板。',
      code: `<Splitter orientation="vertical" style={{ height: '220px', width: '100%' }}>
  <Splitter.Panel defaultSize="45%">上方面板</Splitter.Panel>
  <Splitter.Panel>下方面板</Splitter.Panel>
</Splitter>`,
      render: () => <SplitterVerticalDemo />,
    },
    {
      title: '折叠、懒预览与事件',
      description: '`collapsible` 折叠按钮、`lazy` 预览条、`min` 约束以及 `onCollapse` / `onResizeEnd` 回调。',
      code: `<Splitter
  lazy
  style={{ height: '190px', width: '100%' }}
  collapsible={{ start: true, end: true, showCollapsibleIcon: true, motion: true }}
  onResizeEnd={(sizes) => console.log('resize end', sizes)}
  onCollapse={(collapsed, sizes) => console.log(collapsed, sizes)}
>
  <Splitter.Panel defaultSize={120} min={80} collapsible>面板 A</Splitter.Panel>
  <Splitter.Panel min={100} collapsible>面板 B</Splitter.Panel>
</Splitter>`,
      render: () => <SplitterCollapseDemo />,
    },
  ],
  'components/masonry': [
    {
      title: '基础瀑布流',
      description: '响应式 `columns={{ xs: 1, sm: 2, md: 3 }}`，`gutter` 控制水平与垂直间距。',
      code: `<Masonry
  columns={{ xs: 1, sm: 2, md: 3 }}
  gutter={[12, 12]}
  items={heights.map((height, index) => ({
    key: index,
    children: <div style={{ height }}>Item {index + 1}</div>,
  }))}
/>`,
      render: () => <MasonryBasicDemo />,
    },
    {
      title: '列数与布局回调',
      description: '切换 `columns` 触发重新布局，`onLayoutChange` 返回每个条目最终列索引。',
      code: `const [columns, setColumns] = createSignal(2);

<Space direction="vertical" style={{ width: '100%' }}>
  <Button onClick={() => setColumns(columns() === 2 ? 3 : 2)}>列数：{columns()}</Button>
  <Masonry
    columns={columns()}
    gutter={[12, 12]}
    items={items}
    onLayoutChange={(sortInfo) => console.log(sortInfo.map((item) => item.column))}
  />
</Space>`,
      render: () => <MasonryLayoutDemo />,
    },
    {
      title: '动态增删与 fresh',
      description: '响应式 `items` 增加/移除条目并播放淡入淡出过渡，`fresh` 监听条目自身尺寸变化。',
      code: `const [items, setItems] = createSignal(initialItems);

<Space direction="vertical" style={{ width: '100%' }}>
  <Button onClick={add}>添加条目</Button>
  <Button danger onClick={remove}>移除最后一项</Button>
  <Masonry
    columns={{ xs: 1, sm: 2, md: 3 }}
    gutter={[12, 12]}
    items={items()}
    fresh
  />
</Space>`,
      render: () => <MasonryDynamicDemo />,
    },
  ],
  'components/app': [
    {
      title: 'useApp 与占位句柄',
      description: '当前 `message` / `notification` / `modal` 返回安全占位句柄（真实浮层待 M3）。',
      code: `function AppProbe() {
  const { message } = useApp();
  const [info, setInfo] = createSignal('尚未调用');
  return (
    <Space direction="vertical" size="middle">
      <Button type="primary" onClick={() => {
        const handle = message.success('保存成功');
        setInfo(\`占位句柄 key: \${handle.key}\`);
      }}>调用 message.success()</Button>
      <Text code>{info()}</Text>
    </Space>
  );
}

<App><AppProbe /></App>`,
      render: () => <AppBasicDemo />,
    },
  ],
  'components/config-provider': [
    {
      title: '嵌套主题与算法切换',
      description: '通过局部 ConfigProvider 切换暗色算法、主色与组件 token，TokenSurface 实时读取 `useToken()`。',
      code: `const [dark, setDark] = createSignal(false);

<ConfigProvider
  theme={{
    inherit: false,
    algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
    token: { colorPrimary: '#1677ff', borderRadius: 8 },
    components: { Button: { fontWeight: 600 } },
  }}
>
  <Button type="primary">主按钮</Button>
  <Input placeholder="输入框" allowClear />
</ConfigProvider>`,
      render: () => <ConfigThemeDemo />,
    },
    {
      title: '全局组件尺寸',
      description: '`componentSize` 影响 Button / Input 默认尺寸。',
      code: `<ConfigProvider componentSize={size()}>
  <Space wrap>
    <Button type="primary">按钮</Button>
    <Input placeholder="输入框" allowClear />
  </Space>
</ConfigProvider>`,
      render: () => <ConfigSizeDemo />,
    },
    {
      title: '国际化动态切换',
      description: '`locale` 切换后 `useLocale` 与组件内置文案实时响应。',
      code: `const [zh, setZh] = createSignal(true);

<ConfigProvider locale={zh() ? zhCN : enUS}>
  <LocaleProbe />
</ConfigProvider>`,
      render: () => <ConfigLocaleDemo />,
    },
  ],
  'components/avatar': [
    {
      title: '头像类型与头像组',
      description: '支持尺寸/形状、图片、图标、字符自动缩放与 `Avatar.Group` 最大数量。',
      code: `<Space direction="vertical" size="middle">
  <Space wrap align="center">
    <Avatar size="small">S</Avatar>
    <Avatar>M</Avatar>
    <Avatar size="large" shape="square">L</Avatar>
    <Avatar size={56}>56</Avatar>
    <Avatar src="https://example.com/avatar.png" alt="avatar" />
  </Space>
  <Avatar.Group max={{ count: 2 }} size="large">
    <Avatar>A</Avatar>
    <Avatar>B</Avatar>
    <Avatar>C</Avatar>
    <Avatar>D</Avatar>
  </Avatar.Group>
</Space>`,
      render: () => <AvatarDemo />,
    },
  ],
  'components/badge': [
    {
      title: '数字、红点与状态',
      description: '`count`、`overflowCount`、`dot`、`showZero`、`status` 与自定义颜色。',
      code: `const [count, setCount] = createSignal(5);

<Space wrap size="large" align="center">
  <Badge count={count()}><Avatar shape="square" /></Badge>
  <Badge count={0} showZero><Avatar shape="square" /></Badge>
  <Badge dot><Avatar shape="square" /></Badge>
  <Badge count={120} overflowCount={99}><Avatar shape="square" /></Badge>
  <Badge status="success" text="Success" />
  <Badge color="#722ed1" text="Custom" />
</Space>`,
      render: () => <BadgeDemo />,
    },
    {
      title: '缎带 Ribbon',
      description: '`Badge.Ribbon` 支持 `placement` 与 `color`，可包裹 Card 等容器。',
      code: `<Badge.Ribbon text="Hot">
  <Card title="默认位置" size="small">卡片内容</Card>
</Badge.Ribbon>
<Badge.Ribbon text="New" placement="start" color="red">
  <Card title="起始位置" size="small">卡片内容</Card>
</Badge.Ribbon>`,
      render: () => <BadgeRibbonDemo />,
    },
  ],
  'components/card': [
    {
      title: '基础卡片、网格与页签',
      description: '组合 Title / Extra / Cover / Actions / Meta，并演示 `Card.Grid` 与简化 Tabs。',
      code: `<Card title="Card Title" extra={<a href="#">More</a>} hoverable
  actions={[<span>Action 1</span>, <span>Action 2</span>]}>
  <Card.Meta avatar={<Avatar>M</Avatar>} title="Card Meta" description="描述" />
</Card>

<Card title="Grid Card">
  <Card.Grid>Grid 1</Card.Grid>
  <Card.Grid>Grid 2</Card.Grid>
</Card>

<Card tabList={[{ key: '1', tab: 'Tab 1' }]} defaultActiveTabKey="1">
  Tab 内容
</Card>`,
      render: () => <CardDemo />,
    },
  ],
  'components/tag': [
    {
      title: '变体与颜色',
      description: '预设色、状态色、自定义颜色，以及 `filled` / `solid` / `outlined` 变体。',
      code: `<Space wrap>
  <Tag>Default</Tag>
  <Tag color="success">Success</Tag>
  <Tag color="processing" variant="outlined">Processing</Tag>
  <Tag color="warning" variant="solid">Warning Solid</Tag>
  <Tag color="blue">Blue</Tag>
  <Tag color="#eb2f96">Custom</Tag>
  <Tag closable>Closable</Tag>
  <Tag href="https://example.com" target="_blank">Link</Tag>
</Space>`,
      render: () => <TagDemo />,
    },
    {
      title: '可选择标签',
      description: '`Tag.CheckableTagGroup` 支持单选/多选、受控与非受控。',
      code: `const [tags, setTags] = createSignal(['movie']);

<Tag.CheckableTagGroup
  multiple
  value={tags()}
  options={[
    { value: 'movie', label: 'Movie' },
    { value: 'music', label: 'Music' },
    { value: 'sport', label: 'Sport' },
  ]}
  onChange={(value) => setTags(Array.isArray(value) ? value : [])}
/>`,
      render: () => <TagCheckableDemo />,
    },
  ],
  'components/empty': [
    {
      title: '默认、简洁与自定义图片',
      description: '内置默认/简洁 SVG 占位图，支持自定义图片与 footer 操作区。',
      code: `<Empty description="暂无数据">
  <Button type="primary">立即创建</Button>
</Empty>
<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={false} />
<Empty image="https://example.com/empty.png" description="自定义图片" />`,
      render: () => <EmptyDemo />,
    },
  ],
  'components/descriptions': [
    {
      title: '响应式列数与边框/垂直布局',
      description: '通过 `items` 配置描述项，支持 `span`、`bordered` 与 `layout` 切换。',
      code: `<Descriptions
  title="User Info"
  column={3}
  bordered
  layout="horizontal"
  items={[
    { key: 'name', label: 'Name', children: 'Solid' },
    { key: 'addr', label: 'Address', children: 'Earth', span: 2 },
    { key: 'remark', label: 'Remark', children: '占满整行', span: 'filled' },
  ]}
/>`,
      render: () => <DescriptionsDemo />,
    },
  ],
  'components/collapse': [
    {
      title: '基础折叠面板',
      description: '受控 `activeKey` 与 `onChange(string[])`，支持禁用面板与 extra。',
      code: `const [keys, setKeys] = createSignal(['1']);

<Collapse
  activeKey={keys()}
  onChange={(next) => setKeys(next)}
  items={[
    { key: '1', label: 'Panel 1', children: 'Panel 1 内容' },
    { key: '2', label: 'Panel 2', children: 'Panel 2 内容', extra: 'extra' },
    { key: '3', label: 'Disabled Panel', children: '不可展开', disabled: true },
  ]}
/>`,
      render: () => <CollapseDemo />,
    },
    {
      title: '手风琴、幽灵与图标位置',
      description: '`accordion`、`ghost`、`expandIconPlacement="end"` 与无边框小尺寸。',
      code: `<Collapse accordion ghost expandIconPlacement="end" defaultActiveKey={['a']}
  items={[
    { key: 'a', label: 'Ghost Accordion A', children: '内容 A' },
    { key: 'b', label: 'Ghost Accordion B', children: '内容 B' },
  ]}
/>`,
      render: () => <CollapseExtraDemo />,
    },
  ],
  'components/image': [
    {
      title: '单图预览与分组预览',
      description: '点击图片打开预览，支持缩放、旋转、翻转、切换与键盘操作。',
      code: `<Image src={img} width={220} preview={{ onOpenChange: (open) => console.log(open) }} />

<Image.PreviewGroup preview={{ onChange: (current) => console.log(current) }}>
  <Image src={img1} width={160} />
  <Image src={img2} width={160} />
  <Image src={img3} width={160} />
</Image.PreviewGroup>`,
      render: () => <ImageDemo />,
    },
  ],
  'components/carousel': [
    {
      title: '自动播放与箭头',
      description: '支持循环轮播、指示点、箭头、自动播放与悬停暂停。',
      code: `<Carousel arrows autoplay autoplaySpeed={3000}>
  <div>Slide 1</div>
  <div>Slide 2</div>
  <div>Slide 3</div>
  <div>Slide 4</div>
</Carousel>`,
      render: () => <CarouselDemo />,
    },
    {
      title: '垂直、Fade 与 Ref API',
      description: '`vertical`、`effect="fade"`，通过 ref 调用 `prev` / `next` / `goTo`。',
      code: `let api: CarouselRef | undefined;

<Carousel vertical dotPlacement="start" arrows dots={false} effect="fade"
  ref={(next) => (api = next)}>
  <div>Slide 1</div>
  <div>Slide 2</div>
</Carousel>
<Button onClick={() => api?.prev()}>Prev</Button>
<Button onClick={() => api?.next()}>Next</Button>`,
      render: () => <CarouselVerticalDemo />,
    },
  ],
  'components/alert': [
    {
      title: '类型、变体与语义插槽',
      description: '支持四种类型、`outlined` / `filled` 变体、图标、操作区、横幅与 `classNames` / `styles`。',
      code: `<Alert type="success" title="Success Text" />
<Alert type="info" title="Info Text" description="带描述的提示信息。" showIcon />
<Alert type="warning" title="Warning Filled" variant="filled" showIcon />
<Alert type="error" title="Error" showIcon action={<Button size="small">重试</Button>} closable />
<Alert banner title="Banner 顶部公告" closable />
<Alert icon={<InfoCircleOutlined />} showIcon title="自定义图标"
  classNames={{ root: 'my-alert' }} styles={{ root: { 'border-radius': '12px' } }} />`,
      render: () => <AlertDemo />,
    },
    {
      title: '可关闭、回调与错误边界',
      description: '`closable` 支持配置对象（`closeIcon` / `onClose` / `afterClose` / `disabled`）以及 `Alert.ErrorBoundary`。',
      code: `<Alert
  type="warning"
  title="可关闭并带回调"
  showIcon
  closable={{
    onClose: () => console.log('onClose'),
    afterClose: () => setVisible(false),
  }}
/>
<Alert title="自定义关闭图标" closable={{ closeIcon: <span>收起</span> }} />
<Alert title="禁用关闭按钮" closable={{ disabled: true }} />
<Alert.ErrorBoundary title="出错了">
  <ThrowingComponent />
</Alert.ErrorBoundary>`,
      render: () => <AlertClosableDemo />,
    },
  ],
  'components/progress': [
    {
      title: '线形进度与交互控制',
      description: '支持 `status`、渐变、成功轨道、内部文字、`format` 与尺寸。',
      code: `const [percent, setPercent] = createSignal(40);

<Button onClick={() => setPercent(Math.min(100, percent() + 10))}>+10</Button>
<Progress percent={percent()} />
<Progress percent={percent()} status="active" />
<Progress percent={percent()} strokeColor={{ from: '#108ee9', to: '#87d068' }} />
<Progress percent={percent()} success={{ percent: 80 }} />
<Progress percent={percent()} percentPosition={{ align: 'start', type: 'inner' }} />
<Progress percent={percent()} format={(p) => \`\${p} / 100\`} />`,
      render: () => <ProgressLineDemo />,
    },
    {
      title: '圆形、仪表盘、步骤条与小尺寸',
      description: '`circle` / `dashboard` 支持渐变、`gapDegree` / `gapPlacement`、自定义尺寸与内联小圆；线形支持 `steps`。',
      code: `<Progress type="circle" percent={65} size={96} />
<Progress type="dashboard" percent={65} size={120} gapDegree={90} gapPlacement="bottom" />
<Progress type="circle" percent={65} strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }} />
<Progress type="circle" percent={65} size={16} />
<Progress percent={65} steps={6} />
<Progress percent={65} steps={{ count: 5, gap: 4 }} size="small" />`,
      render: () => <ProgressCircleDemo />,
    },
  ],
  'components/result': [
    {
      title: '状态、插画与操作区',
      description: '内置 success / error / info / warning 图标及 403 / 404 / 500 SVG 插画，支持 `extra` 与 `children` 内容区。',
      code: `<Result status="success" title="操作成功" subTitle="订单号：2017182818828182881"
  extra={<Button type="primary">返回列表</Button>} />
<Result status="404" title="404" subTitle="页面不存在"
  extra={<Button>返回首页</Button>} />
<Result status="warning" title="存在风险操作" extra={<Button type="primary">继续</Button>}>
  <Text>children 渲染在带背景的 body 内容区中。</Text>
</Result>`,
      render: () => <ResultDemo />,
    },
  ],
  'components/skeleton': [
    {
      title: '骨架屏与内容切换',
      description: '`loading` 控制骨架/内容切换，支持 `avatar`、`paragraph`、`active`、`round` 与语义插槽。',
      code: `const [loading, setLoading] = createSignal(true);

<Skeleton loading={loading()} active avatar paragraph={{ rows: 3 }}
  classNames={{ root: 'my-skeleton' }} styles={{ title: { height: '24px' } }}>
  <Card title="真实内容">加载完成后的内容</Card>
</Skeleton>
<Skeleton active round title={{ width: '60%' }}
  paragraph={{ rows: 3, width: ['100%', '100%', '75%'] }} />`,
      render: () => <SkeletonDemo />,
    },
    {
      title: '原子骨架组件',
      description: '`Skeleton.Button` / `Avatar` / `Input` / `Image` / `Node` 支持尺寸、形状、block 与自定义内容。',
      code: `<Skeleton.Button active />
<Skeleton.Button active shape="round" size="large" />
<Skeleton.Avatar active shape="square" size="small" />
<Skeleton.Input active size="large" block />
<Skeleton.Image active />
<Skeleton.Node active style={{ width: '160px', height: '48px' }}>
  <SearchOutlined />
</Skeleton.Node>`,
      render: () => <SkeletonElementDemo />,
    },
  ],
  'components/spin': [
    {
      title: '基础、包裹容器、延迟与自定义指示器',
      description: '`spinning` 控制状态，`delay` 延迟显示，`children` 进入遮罩模式，`indicator` 替换默认 Looper。',
      code: `const [spinning, setSpinning] = createSignal(true);

<Spin spinning={spinning()} delay={300} description="延迟 300ms" />
<Spin size="large" />
<Spin indicator={<LoadingOutlined spin style={{ 'font-size': '28px' }} />} />
<Spin spinning={spinning()} description="内容加载中">
  <Card>被包裹的内容</Card>
</Spin>`,
      render: () => <SpinDemo />,
    },
    {
      title: '百分比进度与全屏加载',
      description: '`percent` 支持数值与 `"auto"` 自动递增；`fullscreen` 渲染全屏遮罩。',
      code: `<Spin percent={35} description="35%" />
<Spin percent="auto" spinning={spinning()} description="auto" />
<Spin fullscreen spinning={fullscreen()} description="全屏加载中..." />`,
      render: () => <SpinPercentDemo />,
    },
  ],
  'components/watermark': [
    {
      title: '文本水印与字体/间距/旋转',
      description: '支持 `content`、`font`、`gap`、`offset`、`rotate`、`zIndex` 与响应式更新。',
      code: `<Watermark
  content={text()}
  font={{ fontSize: 16, color: 'rgba(0,0,0,0.18)' }}
  gap={[80, 80]}
  offset={[10, 10]}
  rotate={-22}
>
  <div style={{ height: 220 }}>文本水印区域</div>
</Watermark>`,
      render: () => <WatermarkDemo />,
    },
    {
      title: '多行内容、逐行字体与图片水印',
      description: '`content` 支持数组与逐行 `font`；`image` 支持图片 URL，加载失败自动回退文本。',
      code: `<Watermark
  content={[
    { text: '多行水印', font: { fontSize: 18, fontWeight: 600 } },
    { text: 'Solid 2', font: { fontSize: 12 } },
  ]}
  gap={[100, 100]}
  onRemove={() => setRemoved(removed() + 1)}
>
  <div style={{ height: 180 }} />
</Watermark>
<Watermark image={demoWatermarkImage} width={120} height={60} gap={[60, 60]} rotate={-15}>
  <div style={{ height: 160 }} />
</Watermark>`,
      render: () => <WatermarkExtraDemo />,
    },
  ],
};

export function getDemos(slug: string): DemoItem[] {
  return DEMOS[slug] ?? [];
}
