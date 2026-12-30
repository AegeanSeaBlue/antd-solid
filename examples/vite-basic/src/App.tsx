import { createSignal, Show } from 'solid-js';
import {
  Button,
  ConfigProvider,
  Divider,
  Input,
  Space,
  Typography,
  darkAlgorithm,
  defaultAlgorithm,
} from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';

export default function App() {
  const [dark, setDark] = createSignal(false);
  const [count, setCount] = createSignal(0);
  const [text, setText] = createSignal('');

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#1677ff', borderRadius: 8 },
      }}
    >
      <div style={{ padding: '32px', 'max-width': '720px', margin: '0 auto' }}>
        <Typography>
          <Typography.Title level={2}>antd-solid · Vite Basic</Typography.Title>
          <Typography.Paragraph>
            通过包导出（<code>antd-solid</code> 与 <code>antd-solid/locale/zh_CN</code>）消费已构建的组件库。
          </Typography.Paragraph>
        </Typography>
        <Divider />
        <Space wrap size="middle">
          <Button type="primary" onClick={() => setCount(count() + 1)}>
            点击次数：{count()}
          </Button>
          <Button onClick={() => setDark(!dark())}>
            {dark() ? '切换到亮色' : '切换到暗色'}
          </Button>
          <Button danger>危险按钮</Button>
          <Button loading>加载中</Button>
        </Space>
        <div style={{ 'margin-top': '16px', 'max-width': '360px' }}>
          <Input
            allowClear
            showCount
            maxLength={30}
            value={text()}
            onChange={(value) => setText(value)}
            placeholder="输入内容"
          />
        </div>
        <Show when={text()}>
          <div style={{ 'margin-top': '12px' }}>你输入了：{text()}</div>
        </Show>
      </div>
    </ConfigProvider>
  );
}
