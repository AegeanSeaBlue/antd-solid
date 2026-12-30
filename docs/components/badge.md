# Badge 徽标数

图标右上角的红点、数字或状态标记。对应 antd v6 的 `Badge` 与 `Badge.Ribbon`，支持溢出计数、状态点、自定义颜色与缎带。

## 引入

```ts
import { Badge } from 'antd-solid';
// 或按需
import Badge from 'antd-solid/badge';
```

## 基础用法

```tsx
<Badge count={5}>
  <span>Box</span>
</Badge>
<Badge count={100} overflowCount={99}>
  <span>Overflow</span>
</Badge>
<Badge dot>
  <span>Dot</span>
</Badge>
<Badge count={0} showZero />
```

- `count` 支持数字、字符串、`JSX.Element` 或 `null`；数字超过 `overflowCount`（默认 `99`）显示 `99+`。
- `showZero` 控制 `0` 是否展示；`dot` 显示红点；`size` 支持 `'default' | 'small' | 'medium'`。
- `offset` 为 `[水平, 垂直]`（数字按 px，字符串按 CSS 长度），生成 `margin-top` 与 `inset-inline-end`。
- `title` 设置提示文本，默认使用当前 `count`；传 `null` / `false` 移除 title。
- 没有子节点时自动添加 `.ant-badge-not-a-wrapper`。

## 状态点与自定义颜色

```tsx
<Badge status="success" text="Success" />
<Badge status="processing" text="Processing" />
<Badge status="error" text="Error" />
<Badge color="#1677ff" text="Custom" />
<Badge color="#123456" count={5}>
  <span>Custom count</span>
</Badge>
```

- `status`：`'success' | 'processing' | 'default' | 'error' | 'warning'`。
- `color`：预设色（如 `blue`、`red`）、状态色（`success` 等）或任意 CSS 颜色；自定义颜色会直接应用到计数背景或状态点。
- `text` 为状态点右侧文案；当无子节点且配置 `status`/`color` 时渲染状态徽标。

## 缎带

```tsx
<Badge.Ribbon text="Hot">
  <Card title="Card">Content</Card>
</Badge.Ribbon>
<Badge.Ribbon text="New" placement="start" color="red">
  <Card>Content</Card>
</Badge.Ribbon>
```

- `placement`：`'start' | 'end'`，默认 `'end'`。
- `color` 支持预设色、状态色或自定义 CSS 颜色；`text` 为缎带内容。
- 外层包装 `.ant-ribbon-wrapper`，缎带为 `.ant-ribbon`，包含 `.ant-ribbon-content` 与 `.ant-ribbon-corner`。

## Badge API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `count` | `number \| string \| JSX.Element \| null` | — | 展示的数字或内容；`null` 不显示 |
| `overflowCount` | `number` | `99` | 最大显示数字，超出显示 `+` |
| `showZero` | `boolean` | `false` | `count` 为 0 时是否显示 |
| `dot` | `boolean` | `false` | 是否显示小红点 |
| `size` | `'default' \| 'small' \| 'medium'` | `'medium'` | 徽标尺寸 |
| `status` | `'success' \| 'processing' \| 'default' \| 'error' \| 'warning'` | — | 状态点类型 |
| `text` | `JSX.Element` | — | 状态点文案 |
| `color` | `string` | — | 预设色、状态色或自定义颜色 |
| `offset` | `[number \| string, number \| string]` | — | 相对子元素偏移 |
| `title` | `string \| null \| false` | — | 原生 title 提示 |
| `classNames` / `styles` | `{ root?, indicator? }` 或 `({ props }) => 对象` | — | 语义化插槽 |
| `prefixCls` | `string` | `'ant-badge'` | 自定义前缀 |
| `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `ref` | `(el: HTMLElement) => void` | — | 根元素 ref |

## Badge.Ribbon API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `JSX.Element` | — | 缎带文案 |
| `color` | `string` | — | 预设色、状态色或自定义颜色 |
| `placement` | `'start' \| 'end'` | `'end'` | 缎带位置 |
| `children` | `JSX.Element` | — | 被包裹内容 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 类名与样式 |

## 主题与样式

`badgeStyle` 从 `antd-solid/badge` 导出，Badge 与 Ribbon 共用同一 `Badge` 样式 key，支持预设/状态色、计数动画（`ant-badge-zoom` 等 keyframes）、状态点与缎带三种 placement。`Badge.Ribbon` 在 `ConfigProvider.direction="rtl"` 下附加 RTL 类。
