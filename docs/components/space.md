# Space 间距

设置组件之间的统一间距，支持水平/垂直、对齐、换行、分割线以及二元组尺寸。Solid 2 下通过 `children()` 解析子节点，自动把每个子节点包进 `.ant-space-item`。

## 引入

```ts
import { Space } from 'antd-solid';
// 或按需
import Space from 'antd-solid/space';
```

## 基础用法

```tsx
import { Space, Button } from 'antd-solid';

<Space>
  <Button type="primary">主要</Button>
  <Button>次要</Button>
</Space>;

<Space direction="vertical" size="middle" style={{ width: '100%' }}>
  <Button block>第一行</Button>
  <Button block>第二行</Button>
</Space>;

<Space size="large" wrap>
  {Array.from({ length: 12 }, (_, i) => (
    <Button key={i}>按钮 {i + 1}</Button>
  ))}
</Space>;
```

## 对齐、分割与尺寸

```tsx
<Space align="center" size={16} split={<span>|</span>}>
  <span>文本</span>
  <Button size="small">按钮</Button>
</Space>

<Space size={[8, 16]} wrap>
  {/* 水平 8px，换行时行间距 16px */}
  <Button>A</Button>
  <Button>B</Button>
</Space>;

<Space direction="vertical" size={[12, 20]}>
  {/* 垂直布局时取第一项 12px 作为 row-gap */}
  <div>A</div>
  <div>B</div>
</Space>;
```

尺寸映射：

| `size` | 值 |
| --- | --- |
| `'small'` | `marginXS`（默认 8） |
| `'middle'` | `margin`（默认 16） |
| `'large'` | `marginLG`（默认 24） |
| `number` | 直接作为 px |

- 单一尺寸同时用于行/列；二元组 `[horizontal, vertical]`：水平布局下 `column-gap` = 第一项、`row-gap`（仅 `wrap` 时）= 第二项；垂直布局下 `row-gap` = 第一项。
- 间距通过 CSS `gap` 实现（不再为 index 计算 margin）。
- `split` 会在相邻两项之间插入 `<span class="ant-space-split">`（第一项前不插入）。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `'small' \| 'middle' \| 'large' \| number \| [SpaceSize, SpaceSize]` | `'small'` | 间距 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向 |
| `align` | `'start' \| 'end' \| 'center' \| 'baseline'` | — | 交叉轴对齐 |
| `wrap` | `boolean` | `false` | 自动换行（水平布局） |
| `split` | `JSX.Element` | — | 相邻项分隔符 |
| `prefixCls` | `string` | `'ant-space'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式（会与 gap 样式合并） |
| `children` | `JSX.Element` | — | 子项（自动展开数组片段） |
| `id` | `string` | — | 原生 id |

## 差异与注意

- 不提供 `Space.Compact`（紧凑布局）与 `Space.Compact` 相关组件 token。
- 不会过滤 `null`/`false` 子节点；如需条件渲染请使用 `<Show>`，避免产生空的 `.ant-space-item`。
- `direction="vertical"` 与 `size={[row, col]}` 同时使用时仅使用第一项作为 `row-gap`（与 CSS gap 语义一致）。
