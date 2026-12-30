# Flex 弹性布局

响应式的 Flex 布局容器，是 `Space` 的底层替代方案，支持对齐、换行、`gap`、自定义 `flex` 与渲染标签。与 antd v6 相同的 gap 尺寸映射。

## 引入

```ts
import { Flex } from 'antd-solid';
// 或按需
import Flex from 'antd-solid/flex';
```

## 基础用法

```tsx
import { Flex, Button, Divider } from 'antd-solid';

<Flex gap="middle" align="center" justify="space-between">
  <span>左侧</span>
  <Button type="primary">右侧按钮</Button>
</Flex>

<Flex vertical gap="small">
  <Button block>垂直 1</Button>
  <Button block>垂直 2</Button>
</Flex>

<Flex wrap gap="small">
  {['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'].map((j) => (
    <Button key={j}>{j}</Button>
  ))}
</Flex>
```

## 尺寸、换行与自定义元素

```tsx
<Flex gap={[16, 8]} wrap="wrap">
  {/* gap: [rowGap, columnGap] */}
  <div>1</div>
  <div>2</div>
</Flex>

<Flex component="nav" flex="1" gap="large" align="baseline">
  <a href="#a">A</a>
  <a href="#b">B</a>
</Flex>

<Flex component="ul" vertical gap={12}>
  <li>项 1</li>
  <li>项 2</li>
</Flex>
```

- `gap`：`'small'` → `marginXS`（8）、`'middle'` → `margin`（16）、`'large'` → `marginLG`（24），或数字（px），或 `[rowGap, columnGap]`。
- 布局规则与 antd 一致：
  - 非 `vertical`：`gap` 写入 `column-gap`；`wrap` 时同时写入 `row-gap`。
  - `vertical`：仅写入 `row-gap`（取 `gap` 第一项）。
- `wrap`：`boolean` 或 `'wrap' | 'wrap-reverse' | 'nowrap'`；`true` → `wrap`，`false` → `nowrap`。
- `justify`：`start | center | end | space-between | space-around | space-evenly`，映射为 `justify-content`。
- `align`：`start | center | end | baseline | stretch`，映射为 `align-items`。
- `flex`：`string | number`，直接写入 `flex` 属性（数字转为无单位字符串）。
- `component`：默认 `'div'`，可传标签名或组件。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `vertical` | `boolean` | `false` | 垂直方向（`flex-direction: column`，附加 `ant-flex-vertical`） |
| `wrap` | `boolean \| 'nowrap' \| 'wrap' \| 'wrap-reverse'` | — | 换行方式 |
| `justify` | `'start' \| 'center' \| 'end' \| 'space-between' \| 'space-around' \| 'space-evenly'` | — | 主轴对齐 |
| `align` | `'start' \| 'center' \| 'end' \| 'baseline' \| 'stretch'` | — | 交叉轴对齐 |
| `gap` | `'small' \| 'middle' \| 'large' \| number \| [FlexGap, FlexGap]` | — | 间距 |
| `flex` | `string \| number` | — | 自身 flex 属性 |
| `component` | `string \| ((props: any) => JSX.Element)` | `'div'` | 渲染元素 |
| `prefixCls` | `string` | `'ant-flex'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式（会与布局样式合并） |
| `children` | `JSX.Element` | — | 子节点 |
| `id` | `string` | — | 原生 id |

## 差异与注意

- 不提供 `Flex.Compact` 等衍生组件。
- `style` 为对象时使用 kebab-case 键；`gap` 等生成的样式会覆盖 `style` 中同名属性。
- 不支持旧版 `Flex` 以外的栅格断点响应式属性（如需可在业务层根据媒体查询/信号组合）。
