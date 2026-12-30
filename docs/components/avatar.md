# Avatar 头像

用来代表用户或事物，支持图片、图标或字符展示。对应 antd v6 的 `Avatar` 与 `Avatar.Group`，并实现响应式尺寸、字符自动缩放与图片加载失败回退。

## 引入

```ts
import { Avatar } from 'antd-solid';
// 或按需
import Avatar from 'antd-solid/avatar';
```

## 基础用法

```tsx
import { Avatar } from 'antd-solid';

<Avatar size="small">SM</Avatar>
<Avatar size="large" shape="square">LG</Avatar>
<Avatar src="https://example.com/avatar.png" alt="user" />
<Avatar icon={<span>★</span>} />
<Avatar size={64}>64</Avatar>
```

- `size`：`'small' | 'middle' | 'medium' | 'large' | number | Partial<Record<Breakpoint, number>>`。响应式对象通过 `useBreakpoint` 匹配当前断点，SSR/首帧回退为默认尺寸。
- `shape`：`'circle' | 'square'`，对应 `.ant-avatar-circle` / `.ant-avatar-square`。
- `src` 支持 URL 字符串或自定义图片元素；字符串地址加载失败时调用 `onError`，返回 `false` 可阻止回退，否则回退到 `icon` 或 `children` 文本。
- 文本头像会在客户端通过 `ResizeObserver` 与 `window.resize` 计算容器与文字宽度并缩放字符（`gap` 默认 `4px`）；SSR 首帧字符透明度为 0，挂载后显示缩放结果。
- `Avatar.Group` 仅渲染前 `max.count`（或 `maxCount`）个头像并追加 `+N` 头像；`size`/`shape` 通过 context 传递给子头像。

## 头像组

```tsx
<Avatar.Group max={{ count: 2 }} size="large" shape="square">
  <Avatar>A</Avatar>
  <Avatar>B</Avatar>
  <Avatar>C</Avatar>
  <Avatar>D</Avatar>
</Avatar.Group>
```

- 超过上限时追加一个 `Avatar` 展示 `+N`，可通过 `max.style` / `maxStyle` 设置其样式。
- `maxPopoverPlacement`、`maxPopoverTrigger` 保留类型兼容；由于 Popover 组件尚未实现，暂不展示浮层。

## Avatar API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `'small' \| 'middle' \| 'medium' \| 'large' \| number \| Partial<Record<Breakpoint, number>>` | `'medium'` | 头像尺寸 |
| `shape` | `'circle' \| 'square'` | `'circle'` | 头像形状 |
| `src` | `string \| JSX.Element` | — | 图片地址或自定义图片元素 |
| `srcSet` | `string` | — | 图片 `srcset` |
| `icon` | `JSX.Element` | — | 图标内容 |
| `alt` | `string` | — | 图片 alt |
| `draggable` | `boolean \| 'true' \| 'false'` | — | 图片拖拽属性 |
| `crossOrigin` | `'' \| 'anonymous' \| 'use-credentials'` | — | 图片跨域属性 |
| `gap` | `number` | `4` | 文本缩放时的左右留白（px） |
| `children` | `JSX.Element` | — | 文本内容 |
| `onError` | `() => boolean \| void` | — | 图片加载失败回调，返回 `false` 阻止回退 |
| `onClick` | `(e: MouseEvent) => void` | — | 点击回调 |
| `prefixCls` | `string` | `'ant-avatar'` | 自定义前缀 |
| `class` / `rootClassName` / `style` | `string` / `CSSProperties \| string` | — | 根元素类名与样式 |
| `id` | `string` | — | 原生 id |
| `ref` | `(el: HTMLElement) => void` | — | 根元素 ref |

## Avatar.Group API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxCount` | `number` | — | 最多显示的头像数量（旧写法） |
| `max` | `{ count?: number; style?: CSSProperties \| string; popover?: any }` | — | 最大数量与 `+N` 样式 |
| `maxStyle` | `CSSProperties \| string` | — | `+N` 头像样式（`max.style` 优先） |
| `size` / `shape` | 同 `Avatar` | — | 传递给子头像的默认尺寸与形状 |
| `maxPopoverPlacement` / `maxPopoverTrigger` | `string` | — | 兼容保留，暂未启用 Popover |
| `prefixCls` | `string` | `'ant-avatar'` | 自定义前缀 |
| `class` / `rootClassName` / `style` / `id` | — | — | 同常规元素 |
| `ref` | `(api: { nativeElement: HTMLElement \| undefined }) => void` | — | 根元素 ref |

## 主题与样式

`avatarStyle` 从 `antd-solid/avatar` 导出；读取 `fontFamily`、`fontSize`、`colorTextLightSolid`、`colorBgContainer`、`colorBorderBg`、`componentSize*` 等 token，支持预设尺寸、自定义数值尺寸、响应式尺寸、图片/图标/文本布局与头像组间距。RTL 通过 `ConfigProvider.direction="rtl"` 处理。
