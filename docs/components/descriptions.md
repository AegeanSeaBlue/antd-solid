# Descriptions 描述列表

成组展示多个只读字段。对应 antd v6 的 `Descriptions` 与 `Descriptions.Item`（同时提供 `Description` 单数别名），支持 items / children、响应式列数与跨度、边框/垂直布局与语义化插槽。

## 引入

```ts
import { Descriptions, Description } from 'antd-solid';
// 或按需
import Descriptions, { Description } from 'antd-solid/descriptions';
```

## 基础用法

```tsx
<Descriptions
  title="User Info"
  extra={<a href="#edit">Edit</a>}
  column={3}
  items={[
    { key: 'name', label: 'Name', children: 'Solid' },
    { key: 'age', label: 'Age', children: 2 },
    { key: 'addr', label: 'Address', children: 'Earth', span: 2 },
    { key: 'remark', label: 'Remark', children: 'Filled row', span: 'filled' },
  ]}
/>

<Descriptions bordered layout="vertical" column={2}>
  <Descriptions.Item label="Name">Solid</Descriptions.Item>
  <Description label="Alias">Works</Description>
</Descriptions>
```

- `items` 优先；否则从直接子节点中解析 `Descriptions.Item` / `Description` 描述符（两者为同一 descriptor，需作为 `Descriptions` 的直接子节点使用）。
- `span` 支持数字、`'filled'`（占满当前列数）或响应式断点映射；非 bordered 模式下超出行宽会自动拆行并收缩跨度，行尾不足列数时由最后一项补齐。
- `column` 支持数字或断点映射；映射按 `xxxl → xxl → xl → lg → md → sm → xs` 匹配，缺省列数映射为 `{ xxxl: 4, xxl: 3, xl: 3, lg: 3, md: 3, sm: 2, xs: 1 }`。
- `bordered` 渲染表格边框；`layout` 支持 `'horizontal' | 'vertical'`，垂直模式上下两行展示标签与内容。
- `colon={false}` 去除标签后的冒号类 `.ant-descriptions-item-no-colon`；`size` 支持 `'default' | 'middle' | 'medium' | 'small'`。

## 语义化样式

```tsx
<Descriptions
  classNames={{ root: 'my-desc', label: 'my-label', content: 'my-content' }}
  styles={(info) => ({ content: { fontWeight: 600 } })}
  title="User"
  items={[{ key: '1', label: 'Name', children: 'Solid' }]}
/>
```

`classNames` / `styles` 支持 `root`、`header`、`title`、`extra`、`label`、`content`（对象或 `({ props }) => 对象`）；单项可通过 `className`、`style`、`labelStyle`、`contentStyle`、`classNames`、`styles` 覆盖。

## Descriptions API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `JSX.Element` | — | 标题 |
| `extra` | `JSX.Element` | — | 额外操作 |
| `column` | `number \| Partial<Record<Breakpoint, number>>` | 响应式默认映射 | 每行列数 |
| `colon` | `boolean` | `true` | 是否显示冒号 |
| `bordered` | `boolean` | `false` | 是否带边框 |
| `layout` | `'horizontal' \| 'vertical'` | `'horizontal'` | 标签与内容排布 |
| `size` | `'default' \| 'small' \| 'medium' \| 'middle'` | `'default'` | 尺寸 |
| `items` | `DescriptionsItemType[]` | — | 描述项数据 |
| `children` | `JSX.Element` | — | `Descriptions.Item` / `Description` 子节点 |
| `labelStyle` / `contentStyle` | `CSSProperties \| string` | — | 标签/内容默认样式 |
| `classNames` / `styles` | 语义对象或函数 | — | 语义化插槽 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `ref` | `(api: { nativeElement: HTMLElement \| undefined }) => void` | — | 根元素 ref |

## Descriptions.Item / Description API

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string \| number` | 项标识 |
| `label` | `JSX.Element` | 标签内容 |
| `children` | `JSX.Element` | 内容（`description` 为兼容别名） |
| `span` | `number \| 'filled' \| Partial<Record<Breakpoint, number>>` | 跨度 |
| `className` / `style` | — | 单项样式 |
| `labelStyle` / `contentStyle` | — | 标签/内容样式 |
| `classNames` / `styles` | `{ label?, content? }` | 单项语义插槽 |

## 主题与样式

`descriptionsStyle` 从 `antd-solid/descriptions` 导出，包含 bordered 表格边框、水平/垂直布局、不同尺寸间距、冒号、RTL 等规则；响应式列数与跨度使用 `useBreakpoint`，SSR/首帧按默认断点映射计算。
