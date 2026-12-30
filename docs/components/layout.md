# Layout 布局

协助进行页面级整体布局。包含 `Layout`、`Header`、`Content`、`Footer`、`Sider`。`Layout` 会自动识别 `Sider` 并添加 `ant-layout-has-sider`（Context 注册 + CSS `:has()` 双保险）。`Sider` 支持折叠、受控/非受控、自定义宽度与触发器。

## 引入

```ts
import { Layout, Header, Content, Footer, Sider } from 'antd-solid';
// 或按需
import Layout, { Header, Content, Footer, Sider } from 'antd-solid/layout';
```

## 基础布局

```tsx
import { Layout, Header, Content, Footer } from 'antd-solid';

<Layout>
  <Header>Header</Header>
  <Content style={{ padding: '24px' }}>Content</Content>
  <Footer>Footer</Footer>
</Layout>;
```

## 侧边栏布局

```tsx
import { Layout, Header, Content, Footer, Sider } from 'antd-solid';

<Layout>
  <Sider collapsible defaultCollapsed={false} onCollapse={(collapsed, type) => console.log(collapsed, type)}>
    <div style={{ height: '100%', color: '#fff', padding: '16px' }}>导航</div>
  </Sider>
  <Layout>
    <Header>Header</Header>
    <Content style={{ padding: '24px' }}>Content</Content>
    <Footer>Footer</Footer>
  </Layout>
</Layout>;
```

## 受控折叠与自定义触发器

```tsx
import { createSignal } from 'solid-js';
import { Layout, Sider, Button } from 'antd-solid';

function AppLayout() {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <Layout>
      <Sider
        collapsible
        collapsed={collapsed()}
        onCollapse={(next) => setCollapsed(next)}
        width={240}
        collapsedWidth={64}
        theme="light"
      >
        内容
      </Sider>
      <Layout>
        <Button onClick={() => setCollapsed(!collapsed())}>
          {collapsed() ? '展开' : '收起'}
        </Button>
      </Layout>
    </Layout>
  );
}
```

自定义触发器：

```tsx
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@antd-solid/icons';

<Sider
  collapsible
  trigger={null}
  collapsed={collapsed()}
  onCollapse={setCollapsed}
>
  ...
</Sider>

// trigger={null} 只隐藏默认触发器，仍可通过外部按钮控制
// 或者传入自定义节点：
<Sider collapsible trigger={<span>≡</span>} reverseArrow>
  ...
</Sider>
```

要点：

- `collapsed` 未传时为非受控，使用 `defaultCollapsed`（默认 `false`）；点击触发器会切换并调用 `onCollapse(next, 'clickTrigger')`。
- `trigger={null}` 时隐藏默认触发器（`showTrigger` 取决于 `collapsible` 或 `trigger !== undefined`）。
- `reverseArrow` 控制折叠箭头翻转方向。
- Sider 宽度通过内联样式 `flex: 0 0 w; width: w; min-width: w; max-width: w` 实现，`width` 默认 200px，`collapsedWidth` 默认 80px；数字转 px，字符串原样。
- 暗色/亮色：`theme="light"` 添加 `.ant-layout-sider-light`（默认暗色背景）。
- 默认触发器渲染字符 `‹` 并带旋转过渡；`aria-label` 当前为 `Expand sidebar` / `Collapse sidebar`。

## API

### Layout

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `hasSider` | `boolean` | 自动检测 | 手动标记包含 Sider（SSR/首屏避免闪动） |
| `component` | `string \| ((props: any) => JSX.Element)` | `'section'` | 自定义根元素 |
| `prefixCls` | `string` | `'ant-layout'` | 自定义前缀 |
| `class` / `style` | `string` / `CSSProperties \| string` | — | 根元素类名/样式 |
| `id` / `children` | `string` / `JSX.Element` | — | 原生属性/子节点 |

### Header / Content / Footer

`LayoutSectionProps`：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prefixCls` | `string` | `'ant-layout'` | 自定义前缀 |
| `class` / `style` / `id` / `children` | 同上 | — | 透传 |

渲染标签分别为 `<header>` / `<main>` / `<footer>`，类名 `.ant-layout-header` / `.ant-layout-content` / `.ant-layout-footer`。Header 高度固定 64px。

### Sider

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `collapsible` | `boolean` | `false` | 可折叠 |
| `collapsed` | `boolean` | — | 受控折叠状态 |
| `defaultCollapsed` | `boolean` | `false` | 非受控初始状态 |
| `onCollapse` | `(collapsed: boolean, type: 'clickTrigger' \| 'responsive') => void` | — | 折叠变化（当前仅 `clickTrigger`） |
| `width` | `number \| string` | `200` | 展开宽度 |
| `collapsedWidth` | `number \| string` | `80` | 折叠宽度 |
| `trigger` | `JSX.Element \| null` | 默认箭头 | 自定义触发器；`null` 隐藏 |
| `theme` | `'dark' \| 'light'` | `'dark'` | 主题 |
| `reverseArrow` | `boolean` | `false` | 翻转箭头方向 |
| `prefixCls` | `string` | `'ant-layout'` | 自定义前缀 |
| `class` / `style` / `id` / `children` | 同上 | — | 透传 |

## 主题

样式基于 alias token：`colorBgLayout`、`colorBgContainer`、`colorText`、`colorTextTertiary`、`colorBorderSecondary`、`colorFillTertiary`、`fontSize`、`lineHeight`、`paddingLG`、`paddingXL`、`motionDurationMid`、`motionEaseInOut`。

## 差异与注意

- Sider 的响应式断点（`breakpoint`/`onBreakpoint`）尚未实现，`'responsive'` 事件来源暂未触发。
- Header 高度固定 64px，尚未暴露 `headerHeight` 组件 token。
- 触发器默认文案（aria-label）为英文，未接入 locale；可用自定义 `trigger` 覆盖视觉内容。
- `Layout` 根元素为 `<section>`，`Content` 为 `<main>`，`Header`/`Footer` 分别为 `<header>`/`<footer>`。
