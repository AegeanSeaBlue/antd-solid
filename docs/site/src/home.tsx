import { createSignal, For } from 'solid-js';
import {
  Button,
  Input,
  Space,
  Typography,
} from 'antd-solid';
import { InfoCircleOutlined, SearchOutlined } from '@antd-solid/icons';
import { CodeBlock } from './ui';

function HeroDemo() {
  const [name, setName] = createSignal('');
  const [count, setCount] = createSignal(0);
  return (
    <div class="hero-demo">
      <div class="hero-demo-head">
        <span class="live-indicator">
          <span class="live-dot" />
          Live Preview
        </span>
        <span class="hero-demo-tag">Solid 2 · antd v6</span>
      </div>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          你好，{name() || 'Solid'}
        </Typography.Title>
        <Input
          value={name()}
          onChange={(value) => setName(value)}
          allowClear
          prefix={<InfoCircleOutlined />}
          placeholder="输入你的名字试试"
        />
        <Space wrap>
          <Button type="primary" onClick={() => setCount(count() + 1)}>
            点击次数：{count()}
          </Button>
          <Button icon={<SearchOutlined />}>搜索</Button>
          <Button color="purple" variant="filled">
            Purple Filled
          </Button>
        </Space>
        <Typography.Text type="secondary">
          右上角可实时切换主题与语言，所有样式由 CSS-in-JS 动态生成。
        </Typography.Text>
      </Space>
    </div>
  );
}

const FEATURES = [
  {
    icon: '{}',
    title: 'CSS-in-JS',
    desc: '自研 @antd-solid/cssinjs 内核，:where(.hash) 低优先级作用域，嵌套与 at-rule 序列化，SSR 按请求提取样式。',
  },
  {
    icon: '◐',
    title: '主题与 Token',
    desc: '对齐 antd v6 的 seed / map / alias token 与亮色、暗色、紧凑算法，ConfigProvider 支持运行时无刷新切换与嵌套。',
  },
  {
    icon: '文',
    title: '国际化',
    desc: 'ConfigProvider.locale + useLocale 响应式文案，内置 zh_CN / en_US，语言包通过子路径按需引入。',
  },
  {
    icon: '✂',
    title: '按需引入',
    desc: '纯 ESM、无顶层副作用、sideEffects 仅 CSS，提供 32 个子路径导出，pnpm size 可量化各入口体积。',
  },
  {
    icon: '⇄',
    title: 'SSR 与 Hydration',
    desc: 'dist（DOM）与 dist-ssr（SSR）双端产物，browser / node 条件自动切换；extractStyle + hydration 无闪烁、无重复样式。',
  },
  {
    icon: '◆',
    title: 'Solid-first',
    desc: '组件函数只执行一次，createMemo 同步注册样式，信号细粒度更新，函数 ref 与原生 class；不引入任何 React 运行时。',
  },
];

const COMPONENT_CARDS = [
  { slug: 'components/button', name: 'Button', cn: '按钮', desc: 'type / variant / color 全组合，加载、图标、形状与链接按钮。', badge: '已实现' },
  { slug: 'components/input', name: 'Input', cn: '输入框', desc: '受控/非受控、清除、前后缀、字数统计与 TextArea。', badge: '已实现' },
  { slug: 'components/typography', name: 'Typography', cn: '排版', desc: '标题、文本、段落、链接，省略、复制与可编辑。', badge: '已实现' },
  { slug: 'components/space', name: 'Space', cn: '间距', desc: '水平/垂直间距、对齐、换行、分割线与二元组尺寸。', badge: '已实现' },
  { slug: 'components/flex', name: 'Flex', cn: '弹性布局', desc: '对齐、换行、gap、flex 与自定义渲染标签。', badge: '已实现' },
  { slug: 'components/divider', name: 'Divider', cn: '分割线', desc: '水平/垂直、虚线、文字位置与边距、尺寸。', badge: '已实现' },
  { slug: 'components/grid', name: 'Grid', cn: '栅格', desc: '24 栅格 Row/Col、响应式 gutter/对齐与 useBreakpoint。', badge: '已实现' },
  { slug: 'components/layout', name: 'Layout', cn: '布局', desc: 'Header / Content / Footer / 可折叠 Sider。', badge: '已实现' },
  { slug: 'components/splitter', name: 'Splitter', cn: '分隔面板', desc: '拖拽分割、触摸、懒预览、折叠展开与自定义图标。', badge: '已实现' },
  { slug: 'components/masonry', name: 'Masonry', cn: '瀑布流', desc: '响应式列数、实测高度、增删过渡与布局回调。', badge: '已实现' },
  { slug: 'components/avatar', name: 'Avatar', cn: '头像', desc: '图片/图标/字符、响应式尺寸、缩放与头像组。', badge: '已实现' },
  { slug: 'components/badge', name: 'Badge', cn: '徽标数', desc: '计数溢出、红点、状态点、自定义颜色与 Ribbon。', badge: '已实现' },
  { slug: 'components/card', name: 'Card', cn: '卡片', desc: '标题/封面/操作、Card.Grid/Meta 与简化 Tabs。', badge: '已实现' },
  { slug: 'components/carousel', name: 'Carousel', cn: '走马灯', desc: '自动播放、箭头、指示点、垂直/Fade 与 Ref API。', badge: '已实现' },
  { slug: 'components/collapse', name: 'Collapse', cn: '折叠面板', desc: '手风琴、受控激活项、自定义图标、语义插槽。', badge: '已实现' },
  { slug: 'components/descriptions', name: 'Descriptions', cn: '描述列表', desc: 'items/children、响应式列与跨度、边框/垂直布局。', badge: '已实现' },
  { slug: 'components/empty', name: 'Empty', cn: '空状态', desc: '默认/简洁 SVG 占位图、自定义图片与 footer。', badge: '已实现' },
  { slug: 'components/image', name: 'Image', cn: '图片', desc: '预览缩放旋转翻转、分组预览、占位与回退。', badge: '已实现' },
  { slug: 'components/tag', name: 'Tag', cn: '标签', desc: '变体与预设色、可关闭、链接与可选择标签组。', badge: '已实现' },
  { slug: 'components/alert', name: 'Alert', cn: '警告提示', desc: '四种类型、变体、横幅、可关闭与 ErrorBoundary。', badge: '已实现' },
  { slug: 'components/progress', name: 'Progress', cn: '进度条', desc: '线形/圆形/仪表盘/步骤条、渐变与成功轨道。', badge: '已实现' },
  { slug: 'components/result', name: 'Result', cn: '结果', desc: '状态图标、403/404/500 插画、额外操作与内容区。', badge: '已实现' },
  { slug: 'components/skeleton', name: 'Skeleton', cn: '骨架屏', desc: '头像/标题/段落组合与 Button/Avatar/Input/Image/Node。', badge: '已实现' },
  { slug: 'components/spin', name: 'Spin', cn: '加载中', desc: '包裹遮罩、全屏、延迟、百分比与自定义指示器。', badge: '已实现' },
  { slug: 'components/watermark', name: 'Watermark', cn: '水印', desc: '文本/多行/图片水印、防篡改观察与嵌套继承。', badge: '已实现' },
  { slug: 'components/config-provider', name: 'ConfigProvider', cn: '全局配置', desc: '主题、语言、尺寸、方向、前缀与浮层容器。', badge: '已实现' },
  { slug: 'components/app', name: 'App', cn: '包裹组件', desc: '应用级上下文与 useApp；消息浮层 UI 计划在 M3 实现。', badge: '占位' },
];

const QUICK_START_CODE = `import { createSignal } from 'solid-js';
import {
  Button,
  ConfigProvider,
  darkAlgorithm,
  defaultAlgorithm,
} from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';

export default function App() {
  const [dark, setDark] = createSignal(false);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{ algorithm: dark() ? darkAlgorithm : defaultAlgorithm }}
    >
      <Button type="primary" onClick={() => setDark(!dark())}>
        {dark() ? '切换亮色' : '切换暗色'}
      </Button>
    </ConfigProvider>
  );
}`;

export function HomePage() {
  return (
    <div class="home">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow">Solid 2 × Ant Design v6</div>
          <h1 class="hero-title">
            用 <span class="gradient-text">Solid 2</span> 的方式，
            <br />
            重新实现 Ant Design
          </h1>
          <p class="hero-subtitle">
            细粒度响应式、CSS-in-JS、主题算法、国际化与 SSR，
            对齐 antd v6 的设计 token 与交互语义，同时保持 Solid 原生写法。
          </p>
          <div class="hero-actions">
            <a class="btn-primary-link" href="#/getting-started">
              快速上手 →
            </a>
            <a class="btn-ghost-link" href="#/components/button">
              浏览组件文档
            </a>
          </div>
          <div class="hero-meta">
            <span>✓ 无 React 运行时</span>
            <span>✓ 双端 SSR 产物</span>
            <span>✓ 90 + 6 项测试通过</span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-glow" />
          <HeroDemo />
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <h2>核心能力</h2>
          <p>五项硬性要求与 Solid-first 设计原则，均已落地并通过测试与示例验证。</p>
        </div>
        <div class="feature-grid">
          <For each={FEATURES}>
            {(feature) => (
              <article class="feature-card">
                <span class="feature-icon">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            )}
          </For>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <h2>快速开始</h2>
          <p>在 Vite 8 + @solidjs/vite-plugin 3 应用中消费，子路径与根入口均可 tree-shake。</p>
        </div>
        <div class="quickstart-grid">
          <div class="quickstart-code">
            <CodeBlock code={QUICK_START_CODE} lang="tsx" />
          </div>
          <div class="quickstart-side">
            <div class="quickstart-card">
              <h3>本地命令</h3>
              <CodeBlock code={'pnpm install\npnpm build\npnpm test\npnpm dev'} lang="bash" compact />
              <p class="muted">
                <code>pnpm dev</code> 启动 playground，<code>pnpm size</code> 输出各入口 gzip 体积。
              </p>
            </div>
            <div class="quickstart-card">
              <h3>子路径导入</h3>
              <CodeBlock
                code={`import Button from 'antd-solid/button';
import { Input, TextArea } from 'antd-solid/input';
import zhCN from 'antd-solid/locale/zh_CN';`}
                lang="ts"
                compact
              />
              <p class="muted">
                根入口命名导入同样支持 tree-shaking；子路径最稳妥。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <h2>组件文档</h2>
          <p>已实现基础、布局、数据展示、反馈与配置能力，文档内含可交互的 Solid 2 示例。</p>
        </div>
        <div class="component-grid">
          <For each={COMPONENT_CARDS}>
            {(item) => (
              <a class="component-card" href={`#/${item.slug}`}>
                <div class="component-card-head">
                  <h3>
                    {item.name}
                    <span>{item.cn}</span>
                  </h3>
                  <span class={['badge', item.badge === '占位' && 'badge-muted']}>
                    {item.badge}
                  </span>
                </div>
                <p>{item.desc}</p>
                <span class="component-card-link">查看文档 →</span>
              </a>
            )}
          </For>
        </div>
      </section>

      <section class="section cta-section">
        <div class="cta-card">
          <div>
            <h2>想了解设计与后续计划？</h2>
            <p>查看 PLAN.md：里程碑进度、已知差异、构建与导出方案说明。</p>
          </div>
          <a class="btn-primary-link" href="#/plan">
            查看设计与进度 →
          </a>
        </div>
      </section>
    </div>
  );
}
