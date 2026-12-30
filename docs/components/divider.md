# Divider 分割线

区隔内容的分割线，支持水平/垂直、虚线、带文字、文字位置与边距、尺寸。带有 `role="separator"` 与 `aria-orientation`。

## 引入

```ts
import { Divider } from 'antd-solid';
// 或按需
import Divider from 'antd-solid/divider';
```

## 基础用法

```tsx
import { Divider, Typography } from 'antd-solid';

<div>
  <p>第一段内容</p>
  <Divider />
  <p>第二段内容</p>
</div>;

<div>
  <span>左</span>
  <Divider type="vertical" />
  <span>右</span>
</div>;

<Divider dashed />

<Divider orientation="left">左侧文字</Divider>
<Divider orientation="right">右侧文字</Divider>
<Divider orientation="start" orientationMargin={32}>起始文字（32px 边距）</Divider>
<Divider orientation="end" orientationMargin="10%">末尾文字</Divider>
```

## 尺寸与朴素样式

```tsx
<Divider size="small" />
<Divider size="middle">中等间距</Divider>
<Divider size="large" />

<Divider plain>朴素文字分割线</Divider>
```

- `size` 将 `margin-block` 设置为 `marginSM 0` / `margin 0` / `marginLG 0`（默认 token 为 12 / 16 / 24）。
- `plain` 使用正文色显示文字（默认文字分割线为次要文本颜色）。
- `orientation`：`left | right | center | start | end`；`left` 归一为 `start`，`right` 归一为 `end`（类名 `.ant-divider-with-text-start` / `-end` / `-center`）。
- `orientationMargin`：仅当 `orientation` 非 `center` 且为水平分割线时生效；数字按 px 处理，字符串原样使用；写入 `margin-inline-start`（start）或 `margin-inline-end`（end）。
- 仅当水平分割线且存在有效 children 时渲染 `.ant-divider-inner-text` 并添加 `with-text` 类；垂直分割线忽略 children。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向 |
| `dashed` | `boolean` | `false` | 虚线 |
| `plain` | `boolean` | `false` | 文字使用正文样式 |
| `orientation` | `'left' \| 'right' \| 'center' \| 'start' \| 'end'` | `'center'` | 文字位置 |
| `orientationMargin` | `string \| number` | — | 文字与边缘距离 |
| `size` | `'small' \| 'middle' \| 'large'` | — | 水平分割线上下间距 |
| `prefixCls` | `string` | `'ant-divider'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式（会与 margin 样式合并） |
| `children` | `JSX.Element` | — | 文字内容 |
| `id` | `string` | — | 原生 id |

## 主题

样式消费 alias token：`colorSplit`、`colorText`、`colorTextHeading`、`margin`、`marginSM`、`marginLG`、`padding`、`fontSize`、`lineWidth`。可通过 `theme.token` 或 `theme.components.Divider` 覆盖。

## 差异与注意

- 不提供 antd v5/v6 新命名的 `variant` 属性（请使用 `orientation`）。
- 根元素始终为 `<div>`（含垂直分割线），如果需要语义化 `<hr>` 可自行用 `component`？当前未提供 `component` 属性，可在业务侧替换。
- 不提供 `titlePlacement`、`align` 旧属性别名。
