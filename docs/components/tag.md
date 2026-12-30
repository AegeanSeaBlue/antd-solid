# Tag 标签

进行标记和分类的小标签。对应 antd v6 的 `Tag`、`Tag.CheckableTag` 与 `Tag.CheckableTagGroup`，支持预设/状态/自定义颜色、填充/实心/描边变体、可关闭、禁用与链接形态。

## 引入

```ts
import { Tag } from 'antd-solid';
// 或按需
import Tag from 'antd-solid/tag';
```

## 基础用法

```tsx
<Tag>Default</Tag>
<Tag color="success">Success</Tag>
<Tag color="processing" variant="outlined">Processing</Tag>
<Tag color="blue" variant="solid">Blue Solid</Tag>
<Tag color="pink-inverse">Pink Inverse</Tag>
<Tag color="#123456" variant="outlined">Custom</Tag>
<Tag color="#ff4d4f" variant="solid">Custom Solid</Tag>
```

- `variant`：`'filled' | 'solid' | 'outlined'`，默认 `'filled'`；`bordered={false}` 作为弃用别名映射到 `filled`。
- `color`：antd 预设色（`magenta`、`red`、`volcano`、`orange`、`gold`、`yellow`、`lime`、`green`、`cyan`、`blue`、`geekblue`、`purple`、`pink`）、状态色（`success`、`processing`、`error`、`warning`、`default`）、`<preset>-inverse` 旧写法（映射为 `solid`）或任意 CSS 颜色。
- 自定义颜色：`filled`/`outlined` 使用 95% 亮度的背景与文字色（`outlined` 同时设置边框色）；`solid` 直接使用该背景色。

## 可关闭、禁用与链接

```tsx
<Tag closable onClose={(e) => console.log(e)}>Closable</Tag>
<Tag closable disabled>Disabled Close</Tag>
<Tag href="https://example.com" target="_blank">Link Tag</Tag>
<Tag href="/docs" disabled>Disabled Link</Tag>
<Tag icon={<span>★</span>} closeIcon={<span>×</span>}>With Icon</Tag>
```

- `closable` 或提供 `onClose` / `closeIcon` 时显示关闭按钮；点击关闭按钮默认隐藏标签（添加 `.ant-tag-hidden`），调用 `onClose(event)`；若事件被 `preventDefault` 则保留。
- 关闭按钮支持键盘 Enter / Space，带 `role="button"` 与 `tabindex`；禁用时点击不会触发效果。
- 设置 `href` 时根元素渲染为 `<a>`，`disabled` 会移除 `href`、阻止点击并设置 `aria-disabled="true"`。

## 可选择标签

```tsx
import { createSignal } from 'solid-js';
import { Tag } from 'antd-solid';

function Checkable() {
  const [checked, setChecked] = createSignal(true);
  return (
    <Tag.CheckableTag checked={checked()} onChange={setChecked}>
      Movie
    </Tag.CheckableTag>
  );
}

<Tag.CheckableTagGroup
  multiple
  defaultValue={['a']}
  options={[
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ]}
  onChange={(value) => console.log(value)}
/>
```

- `CheckableTag` 拥有 `role="checkbox"`、`aria-checked` 与 Space 键切换。
- `CheckableTagGroup` 支持单/多选（`multiple`）、受控 `value` / 非受控 `defaultValue`、`options` 数组（对象或原始值）与 `onChange(value)`；单选取消选中时回调值为 `null`，多选为数组。
- 语义化 `classNames`/`styles` 支持 `root`、`item`（组）与 `root`、`icon`、`content`、`close`（Tag，支持函数 `({ props }) => 对象`）。

## Tag API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `color` | `string` | — | 预设色/状态色/自定义颜色/`-inverse` |
| `variant` | `'filled' \| 'solid' \| 'outlined'` | `'filled'` | 视觉变体 |
| `bordered` | `boolean` | — | 已弃用，请使用 `variant` |
| `closable` | `boolean` | — | 是否可关闭 |
| `closeIcon` | `JSX.Element` | — | 自定义关闭图标 |
| `onClose` | `(e: MouseEvent) => void` | — | 关闭回调 |
| `disabled` | `boolean` | `false` | 禁用 |
| `href` / `target` / `rel` | `string` | — | 链接属性，设置 `href` 时渲染 `<a>` |
| `icon` | `JSX.Element` | — | 前置图标 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` / `title` / `aria-label` | — | — | 根元素属性 |
| `classNames` / `styles` | `{ root?, icon?, content?, close? }` 或 `({ props }) => 对象` | — | 语义化插槽 |
| `onClick` | `(e: MouseEvent) => void` | — | 点击回调 |
| `ref` | `(el: HTMLElement) => void` | — | 根元素 ref |

## CheckableTag / CheckableTagGroup API

| 组件 | 属性 | 类型 | 说明 |
| --- | --- | --- | --- |
| `CheckableTag` | `checked` | `boolean` | 选中状态 |
| `CheckableTag` | `onChange` | `(checked: boolean) => void` | 切换回调 |
| `CheckableTag` | `disabled` / `icon` / `class` / `style` | — | 禁用、图标与样式 |
| `CheckableTagGroup` | `options` | `Array<{ value; label?; className?; style?; disabled? } \| any>` | 选项 |
| `CheckableTagGroup` | `value` / `defaultValue` | `any` / `any[]` | 受控/非受控值 |
| `CheckableTagGroup` | `multiple` | `boolean` | 是否多选 |
| `CheckableTagGroup` | `onChange` | `(value: any) => void` | 值变化回调 |
| `CheckableTagGroup` | `classNames` / `styles` | `{ root?, item? }` | 语义化插槽 |

## 主题与样式

`tagStyle` 从 `antd-solid/tag` 导出，生成 `.ant-tag-{preset}` 与状态色规则、变体交互态、禁用/隐藏、关闭按钮、链接态及 RTL 样式；读取 `Tag` 组件 token 与全局颜色/边框/圆角 token。
