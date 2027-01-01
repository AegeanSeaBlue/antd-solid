import { describe, expect, it } from 'vitest';
import { renderToString } from '@solidjs/web';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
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
  Description,
  Descriptions,
  Empty,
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
  Watermark,
  darkAlgorithm,
  zhCN,
} from 'antd-solid';

describe('SSR', () => {
  it('renders components to HTML and extracts styles synchronously', () => {
    const cache = createCache();
    const html = renderToString(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ token: { colorPrimary: '#ff0000' } }}>
          <Space>
            <Button type="primary">SSR Button</Button>
            <Input defaultValue="hello" />
          </Space>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(html).toContain('SSR Button');
    expect(html).toContain('ant-btn');
    expect(html).toContain('ant-space');
    expect(html).toContain('ant-input');
    expect(html).toContain('value="hello"');

    const css = extractStyle(cache, true);
    expect(css).toContain('#ff0000');
    expect(css).toContain('.ant-btn');
    expect(css).toContain('.ant-input');

    const styleTags = extractStyle(cache);
    expect(styleTags).toContain('<style data-rc-order="prepend" data-css-hash="Button:');
    expect(styleTags).toContain('</style>');
  });

  it('isolates style caches between requests', () => {
    const cacheA = createCache();
    const cacheB = createCache();
    const htmlA = renderToString(() => (
      <StyleProvider cache={cacheA}>
        <ConfigProvider theme={{ token: { colorPrimary: '#111111' } }}>
          <Button type="primary">A</Button>
        </ConfigProvider>
      </StyleProvider>
    ));
    const htmlB = renderToString(() => (
      <StyleProvider cache={cacheB}>
        <ConfigProvider theme={{ token: { colorPrimary: '#222222' } }}>
          <Button type="primary">B</Button>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(htmlA).toContain('A');
    expect(htmlB).toContain('B');
    const cssA = extractStyle(cacheA, true);
    const cssB = extractStyle(cacheB, true);
    expect(cssA).toContain('#111111');
    expect(cssA).not.toContain('#222222');
    expect(cssB).toContain('#222222');
    expect(cssB).not.toContain('#111111');
  });

  it('supports dark theme, locale and Layout/Sider in SSR', () => {
    const cache = createCache();
    const html = renderToString(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ algorithm: darkAlgorithm }} locale={zhCN}>
          <App>
            <Layout>
              <Sider collapsible>Side</Sider>
              <Button type="primary">按钮</Button>
            </Layout>
          </App>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(html).toContain('按 钮');
    expect(html).toContain('ant-layout-sider');
    expect(html).toContain('ant-app');
    const css = extractStyle(cache, true);
    expect(css).toContain('#141414');
    expect(css).toContain('.ant-layout');
    expect(css).toContain('.ant-wave');
  });

  it('renders Grid, Splitter and Masonry in SSR with extracted styles', () => {
    const cache = createCache();
    const html = renderToString(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ token: { colorPrimary: '#ff0000' } }}>
          <Row gutter={[16, { md: 24 }]} justify={{ md: 'center' }}>
            <Col xs={24} md={{ span: 12, offset: 2 }}>Grid Cell</Col>
          </Row>
          <Splitter style={{ height: '200px' }} collapsible>
            <Splitter.Panel defaultSize="30%" collapsible>
              Split Start
            </Splitter.Panel>
            <Splitter.Panel>Split End</Splitter.Panel>
          </Splitter>
          <Masonry
            columns={{ xs: 1, md: 2 }}
            gutter={[8, 8]}
            items={[{ key: 'a', children: 'Masonry A' }, { key: 'b', children: 'Masonry B' }]}
          />
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(html).toContain('Grid Cell');
    expect(html).toContain('ant-row');
    expect(html).toContain('ant-col-xs-24');
    expect(html).toContain('ant-col-md-12');
    expect(html).toContain('Split Start');
    expect(html).toContain('ant-splitter');
    expect(html).toContain('ant-splitter-panel');
    expect(html).toContain('Masonry A');
    expect(html).toContain('ant-masonry');
    expect(html).toContain('ant-masonry-item');

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-row');
    expect(css).toContain('.ant-col-md-12');
    expect(css).toContain('@media (min-width: 768px)');
    expect(css).toContain('.ant-splitter');
    expect(css).toContain('--ant-splitter-bar-preview-offset');
    expect(css).toContain('.ant-masonry');
    expect(css).toContain('.ant-masonry-item');

    const styleTags = extractStyle(cache);
    expect(styleTags).toContain('Grid:');
    expect(styleTags).toContain('Splitter:');
    expect(styleTags).toContain('Masonry:');
  });

  it('renders data display components in SSR with styles and hidden previews', () => {
    const cache = createCache();
    const html = renderToString(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider locale={zhCN}>
          <Empty description="Nothing here" />
          <Tag color="blue" variant="solid">
            SSR Tag
          </Tag>
          <Badge count={12}>
            <span>Badge Child</span>
          </Badge>
          <Badge.Ribbon text="Hot">
            <Card title="SSR Card">Card Body</Card>
          </Badge.Ribbon>
          <Avatar size="large" shape="square">
            AV
          </Avatar>
          <Avatar.Group max={{ count: 1 }}>
            <Avatar>A</Avatar>
            <Avatar>B</Avatar>
          </Avatar.Group>
          <Descriptions bordered column={2} items={[{ key: '1', label: 'Name', children: 'Solid' }]} />
          <Descriptions>
            <Description label="Alias">Works</Description>
          </Descriptions>
          <Collapse defaultActiveKey={['1']}>
            <Collapse.Panel key="1" header="Panel SSR">
              Collapse Body
            </Collapse.Panel>
          </Collapse>
          <Image src="https://example.com/ssr.png" alt="SSR Image" width={120} />
          <Carousel autoplay={false} dots>
            <div>Slide SSR 1</div>
            <div>Slide SSR 2</div>
          </Carousel>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(html).toContain('Nothing here');
    expect(html).toContain('ant-empty');
    expect(html).toContain('SSR Tag');
    expect(html).toContain('ant-tag-solid');
    expect(html).toContain('Badge Child');
    expect(html).toContain('ant-badge-count');
    expect(html).toContain('SSR Card');
    expect(html).toContain('ant-ribbon');
    expect(html).toContain('ant-card');
    expect(html).toContain('ant-avatar-lg');
    expect(html).toContain('ant-avatar-group');
    expect(html).toContain('ant-descriptions-bordered');
    expect(html).toContain('Solid');
    expect(html).toContain('Alias');
    expect(html).toContain('Panel SSR');
    expect(html).toContain('ant-collapse-item-active');
    expect(html).toContain('Collapse Body');
    expect(html).toContain('ant-image');
    expect(html).toContain('SSR Image');
    // Overlay portals/previews are client-only and not rendered in the first SSR frame.
    expect(html).not.toContain('ant-image-preview');
    expect(html).toContain('Slide SSR 1');
    expect(html).toContain('ant-carousel');
    expect(html).toContain('slick-dots');

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-empty');
    expect(css).toContain('.ant-tag');
    expect(css).toContain('.ant-badge');
    expect(css).toContain('.ant-ribbon');
    expect(css).toContain('.ant-avatar');
    expect(css).toContain('.ant-descriptions');
    expect(css).toContain('.ant-collapse');
    expect(css).toContain('.ant-image');
    expect(css).toContain('.ant-carousel');
    expect(css).toContain('@keyframes');

    const styleTags = extractStyle(cache);
    expect(styleTags).toContain('Empty:');
    expect(styleTags).toContain('Tag:');
    expect(styleTags).toContain('Badge:');
    expect(styleTags).toContain('Avatar:');
    expect(styleTags).toContain('Card:');
    expect(styleTags).toContain('Descriptions:');
    expect(styleTags).toContain('Collapse:');
    expect(styleTags).toContain('Image:');
    expect(styleTags).toContain('Carousel:');
  });

  it('renders feedback components in SSR with styles', () => {
    const cache = createCache();
    const html = renderToString(() => (
      <StyleProvider cache={cache}>
        <ConfigProvider locale={zhCN}>
          <Alert type="success" title="SSR Alert" description="Desc" showIcon closable />
          <Progress percent={60} />
          <Progress type="circle" percent={40} />
          <Progress type="line" steps={4} percent={50} />
          <Result status="404" title="SSR Result" subTitle="Missing" />
          <Skeleton avatar active paragraph={{ rows: 2 }} />
          <Skeleton.Button active />
          <Spin spinning description="SSR Spin">
            <div>Spin Child</div>
          </Spin>
          <Watermark content="SSR Watermark">
            <div>Watermark Child</div>
          </Watermark>
        </ConfigProvider>
      </StyleProvider>
    ));
    expect(html).toContain('SSR Alert');
    expect(html).toContain('ant-alert-with-description');
    expect(html).toContain('ant-progress-line');
    expect(html).toContain('ant-progress-circle');
    expect(html).toContain('ant-progress-steps');
    expect(html).toContain('SSR Result');
    expect(html).toContain('ant-result-404');
    expect(html).toContain('ant-skeleton-active');
    expect(html).toContain('ant-skeleton-button');
    expect(html).toContain('SSR Spin');
    expect(html).toContain('ant-spin-spinning');
    expect(html).toContain('Watermark Child');

    const css = extractStyle(cache, true);
    expect(css).toContain('.ant-alert');
    expect(css).toContain('.ant-progress');
    expect(css).toContain('@keyframes antProgressLTRActive');
    expect(css).toContain('.ant-result');
    expect(css).toContain('.ant-skeleton');
    expect(css).toContain('@keyframes ant-skeleton-loading');
    expect(css).toContain('.ant-spin');
    expect(css).toContain('@keyframes antRotate');
    const styleTags = extractStyle(cache);
    expect(styleTags).toContain('Alert:');
    expect(styleTags).toContain('Progress:');
    expect(styleTags).toContain('Result:');
    expect(styleTags).toContain('Skeleton:');
    expect(styleTags).toContain('Spin:');
  });

});
