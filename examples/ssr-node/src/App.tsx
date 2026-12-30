import { createSignal } from 'solid-js';
import {
  Button,
  ConfigProvider,
  Divider,
  Flex,
  Input,
  Space,
  Typography,
  zhCN,
} from 'antd-solid';

export default function App() {
  const [count, setCount] = createSignal(0);
  const [name, setName] = createSignal('');

  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#1677ff' } }}>
      <div style={{ padding: '32px', 'max-width': '720px', margin: '0 auto' }}>
        <Typography>
          <Typography.Title level={2}>antd-solid SSR</Typography.Title>
          <Typography.Paragraph>
            使用 renderToString 在服务端渲染，并通过 createCache + extractStyle 提取 CSS-in-JS 样式，客户端 hydrate 接管交互。
          </Typography.Paragraph>
        </Typography>
        <Divider />
        <Space wrap size="middle">
          <Button type="primary" onClick={() => setCount(count() + 1)}>
            服务端渲染按钮：{count()}
          </Button>
          <Button>默认按钮</Button>
        </Space>
        <Flex gap="middle" style={{ 'margin-top': '16px', 'max-width': '360px' }}>
          <Input
            value={name()}
            onChange={(value) => setName(value)}
            allowClear
            placeholder="输入你的名字"
          />
        </Flex>
        <div style={{ 'margin-top': '12px' }}>你好，{name() || '访客'}！</div>
      </div>
    </ConfigProvider>
  );
}
