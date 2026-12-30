import { createSignal, Show } from 'solid-js';
import {
  App as AntApp,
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
  defaultAlgorithm,
  enUS,
  useApp,
  useToken,
  zhCN,
} from 'antd-solid';

function Demo(props: {
  dark: boolean;
  onToggleDark: () => void;
  lang: 'zh' | 'en';
  onToggleLang: () => void;
}) {
  const token = useToken();
  const { message } = useApp();
  const [name, setName] = createSignal('antd-solid');
  const [notify, setNotify] = createSignal('');

  const zh = () => props.lang === 'zh';

  return (
    <Layout
      style={{
        'min-height': '100vh',
        background: token().colorBgLayout,
        color: token().colorText,
        'font-family': token().fontFamily,
      }}
    >
      <Sider theme={props.dark ? 'dark' : 'light'} collapsible width={220}>
        <div style={{ padding: '16px', 'font-weight': 600 }}>antd-solid</div>
        <div style={{ padding: '0 16px', opacity: 0.75 }}>
          <Text>{zh() ? 'Solid 2 + antd v6' : 'Solid 2 + antd v6'}</Text>
        </div>
      </Sider>
      <Layout style={{ background: token().colorBgLayout }}>
        <Header
          style={{
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'space-between',
            background: token().colorBgContainer,
            color: token().colorText,
            'border-bottom': `1px solid ${token().colorBorderSecondary}`,
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            {zh() ? '组件库演示' : 'Component Playground'}
          </Title>
          <Space>
            <Button onClick={props.onToggleLang}>
              {zh() ? '切换 English' : '切换中文'}
            </Button>
            <Button type="primary" onClick={props.onToggleDark}>
              {props.dark ? (zh() ? '切换亮色' : 'Light') : zh() ? '切换暗色' : 'Dark'}
            </Button>
          </Space>
        </Header>
        <Content style={{ padding: '24px' }}>
          <Flex vertical gap="middle">
            <Typography>
              <Title level={2}>{zh() ? '欢迎使用 antd-solid' : 'Welcome to antd-solid'}</Title>
              <Paragraph copyable>
                {zh()
                  ? '基于 Solid 2 与 antd v6 设计 token 的组件库，支持 CSS-in-JS、主题切换、按需引入、国际化与 SSR。'
                  : 'A Solid 2 component library aligned with antd v6 design tokens, with CSS-in-JS, theming, tree-shaking, i18n and SSR.'}
              </Paragraph>
            </Typography>

            <Divider orientation="left">{zh() ? '基础组件' : 'Basic Components'}</Divider>

            <Space wrap size="middle">
              <Button type="primary" onClick={() => {
                setNotify(zh() ? `主按钮已点击` : 'Primary clicked');
                message.success(zh() ? '操作成功' : 'Success');
              }}>
                {zh() ? '主按钮' : 'Primary'}
              </Button>
              <Button>Default</Button>
              <Button type="dashed">Dashed</Button>
              <Button type="text">Text</Button>
              <Button type="link" href="#docs">
                Link
              </Button>
              <Button danger>{zh() ? '危险' : 'Danger'}</Button>
              <Button loading>{zh() ? '加载中' : 'Loading'}</Button>
              <Button shape="round" color="purple" variant="filled">
                Purple
              </Button>
            </Space>

            <Flex gap="middle" wrap="wrap" align="center">
              <Input
                value={name()}
                onChange={(value) => setName(value)}
                allowClear
                prefix={<span>@</span>}
                placeholder={zh() ? '输入名称' : 'Enter name'}
                style={{ width: '240px' }}
              />
              <Input size="large" placeholder={zh() ? '大号输入框' : 'Large input'} style={{ width: '200px' }} />
              <Input size="small" status="error" placeholder={zh() ? '错误状态' : 'Error status'} style={{ width: '180px' }} />
            </Flex>

            <Input addonBefore="https://" addonAfter=".example.com" defaultValue="antd-solid" style={{ 'max-width': '420px' }} />

            <TextArea
              rows={3}
              showCount
              maxLength={120}
              defaultValue={zh() ? '这是 TextArea 示例' : 'This is a TextArea example'}
              style={{ 'max-width': '480px' }}
            />

            <Show when={notify()}>
              <Text type="success">{notify()}</Text>
            </Show>
          </Flex>
        </Content>
        <Footer style={{ background: token().colorBgContainer, color: token().colorTextSecondary }}>
          antd-solid · Solid 2 · CSS-in-JS · {token().colorPrimary}
        </Footer>
      </Layout>
    </Layout>
  );
}

export default function Playground() {
  const [dark, setDark] = createSignal(false);
  const [lang, setLang] = createSignal<'zh' | 'en'>('zh');

  return (
    <ConfigProvider
      locale={lang() === 'zh' ? zhCN : enUS}
      theme={{
        algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#1677ff' },
      }}
    >
      <AntApp>
        <Demo
          dark={dark()}
          onToggleDark={() => setDark(!dark())}
          lang={lang()}
          onToggleLang={() => setLang(lang() === 'zh' ? 'en' : 'zh')}
        />
      </AntApp>
    </ConfigProvider>
  );
}
