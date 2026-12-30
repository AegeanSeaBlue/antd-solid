# Image 图片

可预览的图片。对应 antd v6 的 `Image` 与 `Image.PreviewGroup`，支持占位/回退、封面遮罩、全屏预览（缩放、旋转、翻转、切换、键盘操作）与分组预览。

## 引入

```ts
import { Image } from 'antd-solid';
// 或按需
import Image from 'antd-solid/image';
```

## 基础用法

```tsx
<Image src="https://example.com/a.png" alt="A" width={200} />

<Image
  src="https://example.com/b.png"
  alt="B"
  placeholder
  fallback="https://example.com/fallback.png"
  preview={{
    onOpenChange: (open) => console.log(open),
  }}
/>
```

- 根元素为 `.ant-image`（`width`/`height` 作用于根容器），图片为 `img.ant-image-img`。
- `style` / `styles.image` / `class` 作用于 `<img>`；`wrapperStyle` / `styles.root` 作用于根容器。
- `placeholder` 为 `true` 时使用占位背景类；传入元素时在图片加载完成前显示 `.ant-image-placeholder` 覆盖层。
- 图片加载失败时若提供 `fallback` 则替换 `src`，否则根元素添加 `.ant-image-error`；`onError` / `onLoad` 正常回调。
- `preview` 默认 `true`（启用预览）；传 `false` 关闭；传对象配置预览参数。默认显示悬停封面遮罩 `.ant-image-cover`（眼睛图标），`preview.cover={false}` 可关闭，`preview.cover={{ coverNode, placement: 'top' | 'bottom' | 'center' }}` 可自定义。
- 点击图片打开预览浮层（SSR 首帧不渲染浮层，客户端打开后挂载）。预览支持：滚轮与按钮缩放（0.5x–50x）、左/右旋转、水平/垂直翻转、Esc 关闭、左右方向键切换、遮罩/空白处点击关闭，以及 `toolbarRender` 自定义工具栏。
- 当前预览浮层直接渲染在组件树内（绝对/固定定位），未使用 Portal；如需挂到其他容器请关注父级 `overflow` 与层叠上下文。

## 分组预览

```tsx
<Image.PreviewGroup
  preview={{
    onChange: (current, prev) => console.log(current, prev),
    open: false,
    onOpenChange: (open, info) => console.log(open, info.current),
  }}
>
  <Image src="https://example.com/1.png" alt="1" />
  <Image src="https://example.com/2.png" alt="2" />
</Image.PreviewGroup>

<Image.PreviewGroup
  items={[
    { data: { src: 'https://example.com/1.png', alt: '1' } },
    { data: { src: 'https://example.com/2.png', alt: '2' } },
  ]}
/>
```

- `PreviewGroup`（`Image.PreviewGroup`）可通过 `children` 内 `Image` 注册，或使用 `items`；`items` 每项支持 `{ data: { src, alt, ... } }` 或直接对象。
- `preview` 支持 `open` / `visible`（受控）、`onOpenChange(open, { current })`、`onVisibleChange`、`current` / `onChange(current, prev)`、`mask`、`blurClassName`、`rootClassName`、`classNames` / `styles`、`toolbarRender`。
- 多图时显示上一张/下一张按钮与进度 `当前 / 总数`，支持循环切换与键盘左右方向键。
- 分组内子图片需为 `Image` 组件且未被 `preview={false}` 关闭；通过 `children` 注册使用客户端挂载时的普通数组登记，触发预览时会刷新分组计数。

## Image API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | — | 图片地址 |
| `alt` | `string` | — | 图片 alt |
| `width` / `height` | `number \| string` | — | 尺寸（作用于根容器与图片） |
| `fallback` | `string` | — | 加载失败回退地址 |
| `placeholder` | `boolean \| JSX.Element` | — | 占位背景或加载前占位元素 |
| `preview` | `boolean \| ImagePreviewConfig` | `true` | 预览配置 |
| `srcSet` / `crossOrigin` / `decoding` / `loading` / `referrerPolicy` / `sizes` / `useMap` / `draggable` | — | — | 透传图片属性 |
| `wrapperStyle` | `CSSProperties \| string` | — | 根容器样式 |
| `style` / `class` | — | — | 图片样式/类名 |
| `classNames` / `styles` | `{ root?, image?, cover?, placeholder?, popup? }` | — | 语义化插槽 |
| `onClick` / `onLoad` / `onError` | 事件回调 | — | 图片事件 |
| `prefixCls` / `rootClassName` / `id` / `ref` | — | — | 根容器属性 |

### ImagePreviewConfig

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `open` / `visible` | `boolean` | 受控打开状态（`visible` 为兼容别名） |
| `onOpenChange` | `(open: boolean) => void` | 打开状态变化 |
| `onVisibleChange` | `(open: boolean, prevOpen: boolean) => void` | 兼容回调 |
| `src` | `string` | 预览使用的图片地址（默认取图片 `src`） |
| `mask` | `boolean` | 是否显示遮罩，默认 `true` |
| `blurClassName` | `string` | 遮罩模糊效果类 |
| `rootClassName` | `string` | 预览根类名 |
| `cover` | `false \| JSX.Element \| { coverNode?, placement? }` | 悬停封面配置 |
| `classNames` / `styles` | `{ root?, mask? }` | 预览根/遮罩样式 |
| `toolbarRender` | `(info, actions) => JSX.Element` | 自定义底部工具栏（`actions.reset()` 重置变换） |

## 主题与样式

`imageStyle` 与 `prepareImageToken` 从 `antd-solid/image` 导出，组件 token 含 `zIndexPopup`、`previewOperationColor`、`previewOperationSize`、`progressAnimationDuration` 等；样式覆盖图片占位背景（Base64 SVG）、封面遮罩、preview 遮罩/图片/关闭/切换/底部工具栏等。

## 差异与注意

- 预览浮层未使用 Portal，且未实现手势缩放/拖拽平移与进度条动画；键盘支持 Esc 与左右方向键。
- 图片加载失败回退后会重置错误态；`preview.maskClassName` 仅保留类型，实际请使用 `blurClassName` 或 `classNames.mask`。
