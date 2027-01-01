# Skeleton 骨架屏

在需要等待加载内容的位置提供一个占位图形组合。对应 antd v6 `Skeleton`：支持头像、标题、段落、动画、圆角，以及 `Button` / `Avatar` / `Input` / `Image` / `Node` 等原子骨架组件。

## 引入

```ts
import { Skeleton } from 'antd-solid';
// 或按需
import Skeleton from 'antd-solid/skeleton';
```

## 基础用法

```tsx
<Skeleton />

<Skeleton active />

<Skeleton avatar paragraph={{ rows: 4 }} />

<Skeleton round active />
```

- `loading` 默认 `true`（未传或为 `true` 时显示骨架）。
- `avatar` 默认 `false`，可传 `true` 或 `{ size?, shape?, class?, style? }`。
- `title` 默认 `true`，可传 `false` 或 `{ width?, class?, style? }`。
- `paragraph` 默认 `true`，可传 `false` 或 `{ rows?, width?, class?, style? }`。
- `active` 开启 shimmer 流光动画（1.4s 无限循环）；`round` 将标题/段落圆角改为主题 `borderRadius`。

### 自动推导配置

未显式传入尺寸/宽度时，会根据 `avatar` / `title` / `paragraph` 组合自动推导：

| 条件 | 推导结果 |
| --- | --- |
| `avatar` 且 `title` 且无 `paragraph` | 头像为 `large` 方形（`square`） |
| 其它有 `avatar` 的情况 | 头像为 `large` 圆形（`circle`） |
| 无 `avatar` 且有 `paragraph` | 标题宽度 `38%` |
| 有 `avatar` 且有 `paragraph` | 标题宽度 `50%` |
| 无 `avatar` 或无 `title` | 段落宽度 `61%` |
| 无 `avatar` 且有 `title` | 段落 3 行，否则 2 行 |

`paragraph.width` 可传单值（仅作用于最后一行）或数组（逐行设置宽度）。

## 加载完成切换内容

```tsx
const [loading, setLoading] = createSignal(true);

<button type="button" onClick={() => setLoading(!loading())}>切换加载态</button>
<Skeleton loading={loading()} active avatar>
  <div>真实内容区域</div>
</Skeleton>
```

- `loading={false}` 时直接渲染 `children`（不渲染骨架结构）。
- 可在 `loading` 之间切换实现加载态与内容态过渡。

## 组合示例

```tsx
<Skeleton avatar={{ size: 'large', shape: 'square' }}>
  <div>内容</div>
</Skeleton>

<Skeleton title={{ width: '60%' }} paragraph={{ rows: 3, width: ['100%', '100%', '80%'] }} />

<Skeleton avatar paragraph={false} />
```

## 原子骨架组件

```tsx
<Skeleton.Button active />
<Skeleton.Button active block size="large" shape="round" />
<Skeleton.Button shape="circle" size="small" />
<Skeleton.Button size={48} />

<Skeleton.Avatar active />
<Skeleton.Avatar shape="square" size="small" />
<Skeleton.Avatar shape="round" size="large" />

<Skeleton.Input active />
<Skeleton.Input active block size="small" />
<Skeleton.Input size="large" />

<Skeleton.Image active />

<Skeleton.Node active>
  <span>自定义节点占位内容</span>
</Skeleton.Node>

<Skeleton.Node active style={{ width: '200px', height: '100px' }}>
  <img src="/logo.svg" alt="" />
</Skeleton.Node>
```

- `Skeleton.Button` / `Avatar` / `Input` 支持：
  - `size`：`'small' | 'medium' | 'large' | 'default' | number`；未传时跟随 `ConfigProvider.componentSize`（默认 `medium`）。数字会直接设置宽高（按钮为 `size * 2` × `size`）。
  - `shape`：`'circle' | 'square' | 'round'`；`Avatar` 默认 `circle`。
  - `active`：开启流光动画。
  - `block`（Button/Input）：宽度占满容器。
  - `classNames` / `styles`：`{ root?, content? }`，分别作用于外层 `.ant-skeleton-element` 与内部原子节点。
- `Skeleton.Image` 渲染内置图片占位 SVG（`viewBox="0 0 1098 1024"`，标题 `Image placeholder`），支持 `active` 与语义化样式。
- `Skeleton.Node` 渲染可自定义尺寸/背景的 `.ant-skeleton-node` 容器，内部可放任意内容（例如图片/图标占位）。

## 语义化插槽与样式

```tsx
<Skeleton
  avatar
  active
  classNames={({ props }) => ({
    root: 'my-skeleton',
    header: 'my-header',
    section: 'my-section',
    avatar: 'my-avatar',
    title: 'my-title',
    paragraph: 'my-paragraph',
  })}
  styles={{
    root: { 'margin-bottom': '16px' },
    title: { height: '24px' },
    paragraph: { 'margin-top': '12px' },
  }}
/>
```

- `classNames` / `styles` 支持对象或函数 `({ props }) => 对象`。
- 主组件插槽：`root`、`header`、`section`、`avatar`、`title`、`paragraph`。
- 原子组件（Button/Avatar/Input/Image/Node）支持 `classNames` / `styles` 对象，字段为 `{ root, content }`。
- RTL 下根节点附加 `.ant-skeleton-rtl`。

## 主题与 Token

- 组件 Token 由 `prepareComponentToken` 派生：`gradientFromColor`（`colorFillContent`）、`gradientToColor`（`colorFill`）、`titleHeight`（`controlHeight / 2`）、`blockRadius`（`borderRadiusSM`）、`paragraphLiHeight`、`paragraphMarginTop` 等。
- 样式导出：`skeletonStyle`、`prepareSkeletonToken`。
- 支持 `ConfigProvider theme.components.Skeleton` 定制、暗色/紧凑算法与 SSR 样式提取；关键帧 `ant-skeleton-loading` 随样式同步抽取。

## Skeleton API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | 是否显示骨架 |
| `active` | `boolean` | `false` | 是否开启动画 |
| `round` | `boolean` | `false` | 标题/段落使用大圆角 |
| `avatar` | `boolean \| SkeletonAvatarProps` | `false` | 头像占位配置 |
| `title` | `boolean \| SkeletonTitleProps` | `true` | 标题占位配置 |
| `paragraph` | `boolean \| SkeletonParagraphProps` | `true` | 段落占位配置 |
| `classNames` / `styles` | 对象或函数 | — | 语义化插槽 |
| `children` | `JSX.Element` | — | `loading=false` 时渲染的内容 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` / `ref` | — | — | 根节点与自定义前缀 |

### SkeletonAvatarProps / SkeletonTitleProps / SkeletonParagraphProps

| 类型 | 字段 |
| --- | --- |
| `SkeletonAvatarProps` | `size?: SkeletonSize`、`shape?: 'circle' \| 'square'`、`class?`、`style?` |
| `SkeletonTitleProps` | `width?: number \| string`、`class?`、`style?` |
| `SkeletonParagraphProps` | `rows?: number`、`width?: number \| string \| Array<number \| string>`、`class?`、`style?` |
