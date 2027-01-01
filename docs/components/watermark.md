# Watermark 水印

给页面的某个区域加上水印。对应 antd v6 `Watermark`：基于 Canvas 生成平铺水印图层，支持文本/多行富文本/图片水印、字体、间距、偏移、旋转、层级，以及防篡改 MutationObserver 与嵌套上下文。

## 引入

```ts
import { Watermark } from 'antd-solid';
// 或按需
import Watermark from 'antd-solid/watermark';
```

## 基础用法

```tsx
<Watermark content="Ant Design">
  <div style={{ height: '300px' }} />
</Watermark>

<Watermark content="Ant Design" style={{ width: '400px', height: '240px' }}>
  <div style={{ height: '100%' }} />
</Watermark>
```

- 根容器默认 `position: relative; overflow: hidden`，与自定义 `style` 合并（自定义值优先）。
- 水印层为绝对定位的 `div`，`pointer-events: none` 且 `background-repeat: repeat`，不阻挡内容交互。
- 水印通过 `canvas.toDataURL()` 生成图片并写入内联 `background-image`；仅在客户端挂载后绘制（SSR 时安全输出包裹容器与 children）。

## 多行与逐行字体

```tsx
<Watermark
  content={[
    { text: 'Ant Design', font: { color: 'rgba(0,0,0,0.12)', fontSize: 18, fontWeight: 600 } },
    { text: 'Solid 2', font: { color: '#1677ff', fontSize: 14 } },
  ]}
  gap={[80, 80]}
>
  <div style={{ height: '260px' }} />
</Watermark>
```

- `content` 支持 `string`、`{ text, font? }` 或它们的数组。
- 数组每项可覆盖全局 `font`，空文本仍可保留占位行。
- 多行文本由 Canvas 逐行绘制，行高使用 `fontSize + 3`。

## 图片水印

```tsx
<Watermark image="https://example.com/logo.png" width={160} height={90} gap={[60, 60]}>
  <div style={{ height: '260px' }} />
</Watermark>

<Watermark image="/logo.svg" content="品牌水印" gap={[80, 80]}>
  <div style={{ height: '260px' }} />
</Watermark>
```

- `image` 支持 URL 字符串，默认尺寸 `120 × 64`，可用 `width` / `height` 覆盖。
- 图片以 `crossOrigin = 'anonymous'`、`referrerPolicy = 'no-referrer'` 加载以支持跨域 Canvas；加载失败时自动回退到 `content` 文本水印。
- 同时提供 `image` 与 `content` 时优先绘制图片。

## 字体、间距、偏移与层级

```tsx
<Watermark
  content="内部资料"
  font={{
    color: 'rgba(0,0,0,0.18)',
    fontSize: 20,
    fontWeight: 'bold',
    fontStyle: 'italic',
    fontFamily: 'Georgia, serif',
    textAlign: 'left',
  }}
  gap={[120, 120]}
  offset={[20, 30]}
  rotate={-15}
  zIndex={200}
  onRemove={() => console.log('watermark removed')}
>
  <div style={{ height: '260px' }} />
</Watermark>
```

- `font` 默认：`color = token.colorFill`、`fontSize = token.fontSizeLG`、`fontWeight = 400`、`fontStyle = 'normal'`、`fontFamily = 'sans-serif'`、`textAlign = 'center'`。
- `gap` 默认 `[100, 100]`；`offset` 默认 `[gapX / 2, gapY / 2]`。
- `rotate` 默认 `-22`（度）；`zIndex` 默认 `token.zIndexPopupBase - 1`。
- 文本默认尺寸通过 `measureText` 与字体度量自动计算，也可用 `width` / `height` 强制指定。

## 防篡改与 onRemove

```tsx
<Watermark content="防篡改" onRemove={() => console.log('检测到水印被移除/重新挂载')}>
  <div style={{ height: '200px' }} />
</Watermark>
```

- 组件内部使用 `MutationObserver` 监听目标容器的子节点、`style`、`class` 变化：
  - 水印节点被删除或属性被修改时，自动重新绘制并重新挂载水印；
  - 根容器的 `position` / `overflow` 被修改时自动恢复为合并样式值。
- 水印节点被外部移除时重新挂载会触发 `onRemove` 回调。
- 重复渲染会通过 `requestAnimationFrame` 合并刷新，组件卸载时自动断开观察器并移除水印层。

## 嵌套与继承（inherit / usePanelRef）

```tsx
<Watermark content="全局水印">
  <div style={{ height: '200px' }} />
  <Watermark content="局部水印" inherit={false}>
    <div style={{ height: '120px' }} />
  </Watermark>
</Watermark>
```

- `inherit` 默认 `true`：通过 `WatermarkContext` 向下提供 `add` / `remove` 方法，供内部组件（如 Drawer 面板）把自身节点注册到父级水印。
- `inherit={false}` 时不再向下透传上下文。
- 工具 Hook：`usePanelRef(panelSelector?)` 返回 ref 回调，可将元素（或其匹配 `panelSelector` 的子节点）加入祖先 `Watermark` 的目标集合。
- `WatermarkContext` 可在自定义组件中消费，手动调用 `add(element)` / `remove(element)` 将任意节点纳入水印覆盖。

## 主题与 SSR

- 默认水印颜色/字号/层级取自主题 token，暗色/紧凑主题或自定义 token 自动生效。
- 支持 `class`、`className`（兼容别名）、`rootClassName`、`style`、`id` 与 `ref`。
- 水印绘制仅在 effect 中访问 `document` / `window` / `Image`，SSR 渲染不会报错；水印层将在客户端 hydration 后生成。

## Watermark API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `string \| WatermarkText \| Array<string \| WatermarkText>` | — | 文本水印内容（支持多行与逐行字体） |
| `image` | `string` | — | 图片水印 URL，加载失败回退文本 |
| `width` | `number` | 文本自动 / 图片 120 | 单个水印宽 |
| `height` | `number` | 文本自动 / 图片 64 | 单个水印高 |
| `font` | `WatermarkFont` | 见上文 | 文本字体样式 |
| `gap` | `[number, number]` | `[100, 100]` | 水印间距 |
| `offset` | `[number, number]` | `[gapX/2, gapY/2]` | 相对容器偏移 |
| `rotate` | `number` | `-22` | 旋转角度（度） |
| `zIndex` | `number` | `zIndexPopupBase - 1` | 水印层层级 |
| `children` | `JSX.Element` | — | 被水印覆盖的内容 |
| `inherit` | `boolean` | `true` | 是否向下继承水印上下文 |
| `onRemove` | `() => void` | — | 水印被外部移除并重挂载时触发 |
| `class` / `className` / `rootClassName` / `style` / `id` / `ref` | — | — | 根节点属性 |

### WatermarkFont

| 字段 | 类型 | 默认值 |
| --- | --- | --- |
| `color` | `string` | `token.colorFill` |
| `fontSize` | `number \| string` | `token.fontSizeLG` |
| `fontWeight` | `'normal' \| 'lighter' \| 'bold' \| 'bolder' \| number` | `400` |
| `fontStyle` | `'none' \| 'normal' \| 'italic' \| 'oblique'` | `'normal'` |
| `fontFamily` | `string` | `'sans-serif'` |
| `textAlign` | `CanvasTextAlign` | `'center'` |

### 导出工具

- `WatermarkContext`、`WatermarkContextProps`、`usePanelRef`
- 类型：`WatermarkProps`、`WatermarkFont`、`WatermarkText`、`WatermarkContent`
