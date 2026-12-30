# Empty 空状态

空状态时的展示占位图。对应 antd v6 的 `Empty`，内置动态着色的默认/简洁 SVG 占位图，支持自定义图片、描述、footer 与语义化样式。

## 引入

```ts
import { Empty } from 'antd-solid';
// 或按需
import Empty from 'antd-solid/empty';
```

## 基础用法

```tsx
<Empty />

<Empty description="No data">
  <button type="button">Create now</button>
</Empty>

<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={false} />
```

- 默认图片为 `Empty.PRESENTED_IMAGE_DEFAULT`（内联 SVG，按主题 token 着色）；`Empty.PRESENTED_IMAGE_SIMPLE` 为简洁版占位图。
- `image` 支持 `JSX.Element`、图片 URL 字符串（渲染 `<img draggable="false" alt="..." />`）或 `(props: { title? }) => JSX.Element` 渲染函数。
- `description` 默认读取当前 locale 的 `Empty.description`（中文「暂无数据」，英文 `No data`）；传 `false` / `null` 可隐藏描述。
- `children` 渲染为底部 `.ant-empty-footer` 操作区；`imageStyle` 作用于图片容器。

## 自定义内容

```tsx
<Empty
  image="https://example.com/empty.png"
  description="暂无相关内容"
>
  <button type="button">刷新</button>
</Empty>

<Empty
  classNames={{ root: 'my-empty', description: 'my-empty-desc' }}
  styles={{ root: { padding: 24 }, description: { color: '#999' } }}
  description="自定义样式"
/>
```

- `classNames` / `styles` 支持 `{ root, image, description, footer }` 或函数 `({ props }) => 对象`。
- 简洁模式的根元素附加 `.ant-empty-normal`；RTL 时附加 `.ant-empty-rtl`。
- 内置 SVG 为 `aria` 友好的标题（`<title>`）使用描述文案。

## Empty API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `image` | `JSX.Element \| string \| ((props: any) => JSX.Element)` | `Empty.PRESENTED_IMAGE_DEFAULT` | 自定义占位图 |
| `imageStyle` | `CSSProperties \| string` | — | 图片容器样式 |
| `description` | `JSX.Element` | locale `Empty.description` | 描述内容 |
| `children` | `JSX.Element` | — | 底部操作区 |
| `classNames` / `styles` | `{ root?, image?, description?, footer? }` 或函数 | — | 语义化插槽 |
| `prefixCls` | `string` | `'ant-empty'` | 自定义前缀 |
| `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `onClick` | `(e: MouseEvent) => void` | — | 根元素点击 |

## 主题与样式

`emptyStyle` 从 `antd-solid/empty` 导出；默认 SVG 通过 `colorFill`、`colorFillTertiary`、`colorFillQuaternary`、`colorBgContainer`、`colorBorder` 等 token 派生填充色，切换暗色/紧凑主题或自定义 token 时自动更新。文案通过 `ConfigProvider.locale` 响应式切换。
