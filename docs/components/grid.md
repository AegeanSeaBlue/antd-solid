# Grid 栅格

24 栅格布局系统，包含 `Row`、`Col` 与响应式断点 Hook `useBreakpoint`。对齐 antd v6 的栅格类名、CSS 变量、媒体查询与 gutter 计算，同时按 Solid 2 的方式以信号驱动断点响应。

## 引入

```ts
import { Row, Col, Grid, useBreakpoint } from 'antd-solid';
// 或按需（默认导出为 Grid 对象，含 useBreakpoint）
import Grid, { Row, Col, useBreakpoint } from 'antd-solid/grid';
```

## 基础用法

```tsx
import { Row, Col } from 'antd-solid';

<Row gutter={[16, 16]}>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
</Row>;

<Row gutter={16}>
  <Col span={8}>col-8</Col>
  <Col span={8} offset={8}>
    col-8 offset-8
  </Col>
</Row>;

<Row wrap={false}>
  <Col span={8}>固定宽度</Col>
  <Col flex="auto">自适应剩余空间</Col>
</Row>;
```

- 栅格总宽 24 列；`span` / `offset` / `push` / `pull` / `order` 支持 `0` 与自定义数值（antd 类名如 `.ant-col-12`、`.ant-col-offset-4`）。
- `gutter`：数字 / CSS 长度字符串 / 响应式映射（如 `{ md: 24 }`），或 `[horizontal, vertical]` 二元组；数字按 px 处理。水平 gutter 会写入 `Row` 的负 `margin-inline` 与 `Col` 的 `padding-inline`，第二项写入 `Row` 的 `row-gap`。
- `wrap={false}` 添加 `.ant-row-no-wrap`，且带 `flex` 的 `Col` 会设置 `min-width: 0`（对应 antd 的 flex 收缩保护）。
- `justify`：`start | end | center | space-around | space-between | space-evenly`，`align`：`top | middle | bottom | stretch`，均可传响应式映射对象。
- `flex`：数字、`auto`、`<数字>px/em/rem/%` 或合法 `flex` 简写字符串。数字生成 `${n} ${n} auto`，`auto` 生成 `1 1 auto`，单宽度生成为 `0 0 <宽度>`。

## 响应式

断点与 antd 默认一致：

| 断点 | 媒体查询 |
| --- | --- |
| `xs` | `(max-width: 575px)` |
| `sm` | `(min-width: 576px)` |
| `md` | `(min-width: 768px)` |
| `lg` | `(min-width: 992px)` |
| `xl` | `(min-width: 1200px)` |
| `xxl` | `(min-width: 1600px)` |
| `xxxl` | `(min-width: 1920px)` |

```tsx
<Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
  <Col xs={24} sm={12} md={{ span: 8, offset: 2 }} lg={{ span: 6, order: 1 }}>
    A
  </Col>
  <Col xs={24} sm={12} md={6} lg={{ span: 6, flex: '1 1 200px' }}>
    B
  </Col>
</Row>;

<Row justify={{ md: 'center' }} align={{ xs: 'top', lg: 'middle' }}>
  <Col span={6}>响应式对齐</Col>
</Row>;
```

- 断点属性（`xs` / `sm` / `md` / `lg` / `xl` / `xxl` / `xxxl`）可传数字（即 span）或 `ColSize` 对象：`{ span, offset, push, pull, order, flex }`。
- 响应式 `flex` 通过 CSS 变量写入内联样式（如 `--ant-col-md-flex`），由 `.ant-col-md-flex` 样式读取；对应媒体查询与类名全部由 CSS-in-JS 生成（`@media (min-width: 768px)` 等）。
- `Row` 仅在 `align` / `justify` / `gutter` 中出现响应式对象时才订阅 `matchMedia`；普通静态 `Row` 不产生额外监听。
- `span={0}` 在对应断点隐藏列（`display: none`）；响应式属性与 antd 一致，从大到小（`xxxl → xxl → xl → lg → md → sm → xs`）取首个当前命中且配置了值的断点。

## 断点 Hook

```tsx
import { createSignal, For } from 'solid-js';
import { useBreakpoint } from 'antd-solid';

function BreakpointProbe() {
  const screens = useBreakpoint();
  return (
    <div>
      <For each={['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'] as const}>
        {(bp) => <span>{bp}: {String(!!screens()[bp])} </span>}
      </For>
    </div>
  );
}
```

- `useBreakpoint()` 返回访问器 `() => ScreenMap`（Solid 风格，与 antd 直接返回对象不同），读取 `screens().md`。
- `Grid.useBreakpoint` 与命名导出 `useBreakpoint` 等价。
- SSR 与客户端首帧返回 `{}`（不访问 `window`/`matchMedia`，避免 hydration mismatch）；客户端挂载后通过 `matchMedia` 订阅更新，组件卸载或断点集合变化时清理监听。
- `useBreakpoint` / `useGutter` 亦可从 `antd-solid/grid` 额外导出使用（`Grid` 自身只挂载 `useBreakpoint`）。

## Row API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `gutter` | `Gutter \| [Gutter, Gutter]` | `0` | 栅格间隔；`Gutter = number \| string \| Partial<Record<Breakpoint, number \| string>>` |
| `align` | `RowAlign \| ResponsiveLike<RowAlign>` | — | 垂直对齐：`top` / `middle` / `bottom` / `stretch` |
| `justify` | `RowJustify \| ResponsiveLike<RowJustify>` | — | 水平排列：`start` / `end` / `center` / `space-around` / `space-between` / `space-evenly` |
| `wrap` | `boolean` | `true` | 是否换行；`false` 添加 `ant-row-no-wrap` |
| `prefixCls` | `string` | `'ant-row'`（或 `ConfigProvider.prefixCls + '-row'`） | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式（与 gutter 样式合并，gutter 优先） |
| `id` | `string` | — | 原生 id |
| `ref` | `(el: HTMLDivElement) => void` | — | 函数 ref |
| `children` | `JSX.Element` | — | 子节点（通常为 `Col`） |

## Col API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `span` | `number \| string` | — | 栅格占位格数（0–24） |
| `offset` | `number \| string` | — | 向右偏移格数 |
| `push` | `number \| string` | — | 向右移动格数（`inset-inline-start`） |
| `pull` | `number \| string` | — | 向左移动格数（`inset-inline-end`） |
| `order` | `number \| string` | — | flex 顺序 |
| `flex` | `number \| string` | — | flex 布局简写/数字/宽度 |
| `xs` / `sm` / `md` / `lg` / `xl` / `xxl` / `xxxl` | `number \| ColSize` | — | 各断点下的 span 或 `{ span, offset, push, pull, order, flex }` |
| `prefixCls` | `string` | `'ant-col'`（或 `ConfigProvider.prefixCls + '-col'`） | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式（与 gutter/flex 样式合并） |
| `id` | `string` | — | 原生 id |
| `ref` | `(el: HTMLDivElement) => void` | — | 函数 ref |
| `children` | `JSX.Element` | — | 子节点 |

## 主题与样式

`Row` / `Col` 共用 `Grid` 样式 key，组件 token 可通过 `theme.components.Grid` 覆盖 `gridColumns`（默认 24）；样式函数消费 `screenXS...screenXXXL` 断点 token 与 `ConfigProvider.prefixCls`。支持 `ConfigProvider.direction="rtl"`：`Row` / `Col` 添加 `-rtl` 类，偏移与移动使用逻辑属性（`margin-inline`、`inset-inline-start/end`）。

## 差异与注意

- 仅提供 antd 的功能集合，不提供 React 专属的 `className`、对象形式 `ref` 或 `forwardRef`；`ref` 为函数。
- `style` 对象使用 kebab-case 键（Solid 2 类型约束），如 `{ '--custom': '1px' }`。
- `Grid` 是 `{ useBreakpoint }` 静态对象，不含 `Grid.Row` / `Grid.Col` 属性；请直接使用命名导出 `Row` / `Col`。
- `Col` 的 `flex` 与 antd 一致：非响应式 `flex` 写入内联 `flex`；响应式断点下的 `flex` 通过 CSS 变量与媒体查询生效。
- 未实现 antd 旧版 `Grid.useBreakpoint` 的 options 参数（`refreshOnChange` 等），默认挂载即订阅并随主题 token 更新。
