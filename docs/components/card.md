# Card 卡片

通用卡片容器，对应 antd v6 的 `Card`、`Card.Grid` 与 `Card.Meta`。支持标题/额外操作、封面、操作栏、简化 Tabs、加载占位、网格与语义化插槽。

## 引入

```ts
import { Card } from 'antd-solid';
// 或按需
import Card from 'antd-solid/card';
```

## 基础用法

```tsx
<Card
  title="Card Title"
  extra={<a href="#more">More</a>}
  hoverable
  cover={<img alt="cover" src="https://example.com/cover.png" />}
  actions={[<span>Action 1</span>, <span>Action 2</span>]}
>
  <Card.Meta
    avatar={<span>A</span>}
    title="Meta Title"
    description="This is the description"
  />
  <Card.Grid>Grid 1</Card.Grid>
  <Card.Grid hoverable={false}>Grid 2</Card.Grid>
</Card>
```

- `Card.Grid` 为描述符节点，由父级 `Card` 收集并在 `.ant-card-body` 内渲染为 `.ant-card-grid`；自动添加 `.ant-card-contain-grid`，默认网格 `hoverable` 为 `true`。
- `Card.Meta` 渲染 `.ant-card-meta-avatar`、`.ant-card-meta-title`、`.ant-card-meta-description`。
- `actions` 渲染在 `.ant-card-actions` 列表中；`cover` 渲染在卡片顶部内容区。
- `loading` 时渲染简化灰条占位（`.ant-card-loading-block` + 关键帧动画），并隐藏业务内容与操作栏。
- `type="inner"` 渲染内嵌卡片样式；`variant="borderless"` 或 `bordered={false}` 移除边框样式；`size` 支持 `'default' | 'small' | 'medium' | 'middle'`。

## 简化 Tabs

```tsx
<Card
  title="Tabs Card"
  tabList={[
    { key: 'a', tab: 'Tab A' },
    { key: 'b', tab: 'Tab B', disabled: true },
  ]}
  defaultActiveTabKey="a"
  onTabChange={(key) => console.log(key)}
>
  Tab content
</Card>
```

- 支持受控 `activeTabKey` 与非受控 `defaultActiveTabKey`，回调 `onTabChange(key)`、`tabProps.onChange(key)`。
- `tabBarExtraContent` 渲染在卡片头部右侧；`tabList` 项支持 `key`、`tab`、`disabled`。
- 当前实现使用原生按钮（`role="tab"`、`aria-selected`）与简化头部结构，未复用完整 `Tabs` 组件。

## Card API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `JSX.Element` | — | 卡片标题 |
| `extra` | `JSX.Element` | — | 右上角内容 |
| `cover` | `JSX.Element` | — | 封面内容 |
| `actions` | `JSX.Element[]` | — | 底部操作列表 |
| `hoverable` | `boolean` | `false` | 悬浮抬起效果 |
| `loading` | `boolean` | `false` | 加载占位 |
| `bordered` | `boolean` | `true` | 是否有边框（弃用，优先 `variant`） |
| `variant` | `'border' \| 'borderless'` | `'border'` | 边框变体 |
| `size` | `'default' \| 'small' \| 'medium' \| 'middle'` | `'default'` | 卡片尺寸 |
| `type` | `'inner'` | — | 内嵌卡片 |
| `tabList` | `CardTab[]` | — | 头部页签列表 |
| `activeTabKey` / `defaultActiveTabKey` | `string` | — | 受控/非受控激活页签 |
| `onTabChange` | `(key: string) => void` | — | 页签切换回调 |
| `tabProps` | `{ onChange?: (key: string) => void; [key: string]: any }` | — | 页签属性兼容 |
| `tabBarExtraContent` | `JSX.Element` | — | 页签栏额外内容 |
| `classNames` / `styles` | `{ root?, header?, title?, extra?, cover?, body?, actions? }` 或 `({ props }) => 对象` | — | 语义化插槽 |
| `headStyle` / `bodyStyle` | `CSSProperties \| string` | — | 旧样式属性（`styles.header` / `styles.body` 优先） |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `onClick` | `(e: MouseEvent) => void` | — | 根元素点击 |
| `ref` | `(el: HTMLElement) => void` | — | 根元素 ref |

## Card.Grid API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `hoverable` | `boolean` | `true` | 网格悬浮效果 |
| `class` / `style` / `children` / `id` | — | — | 网格元素属性 |

## Card.Meta API

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `avatar` | `JSX.Element` | 头像区域 |
| `title` | `JSX.Element` | 标题 |
| `description` | `JSX.Element` | 描述 |
| `class` / `style` / `children` | — | 类名、样式与子内容 |

## 主题与样式

`cardStyle` 从 `antd-solid/card` 导出，读取卡片圆角、内外边距、头部背景、边框、阴影、网格间距与 loading 动画 token，支持 `type="inner"`、`contain-grid`、`contain-tabs`、`small`、`borderless`、`hoverable` 与 RTL。
