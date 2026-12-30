# Masonry 瀑布流

按列排布不等高内容的自适应瀑布流组件，对应 antd v6 的 `Masonry`。支持响应式列数、水平/垂直间距、自定义条目渲染、布局回调与条目增删过渡；基于 DOM 实测高度与贪心最短列算法布局。

## 引入

```ts
import { Masonry } from 'antd-solid';
// 或按需
import Masonry from 'antd-solid/masonry';
```

## 基础用法

```tsx
import { Masonry } from 'antd-solid';

const heights = [90, 140, 70, 110, 160, 80];

<Masonry
  columns={3}
  gutter={[12, 12]}
  items={heights.map((height, index) => ({
    key: index,
    children: <div style={{ height: `${height}px` }}>Item {index + 1}</div>,
  }))}
/>;
```

- `columns`：数字或断点映射（如 `{ xs: 1, sm: 2, md: 3 }`）。不传默认 `3`；映射模式下匹配当前断点（从大到小取首个命中且配置了值的断点），无匹配时回退 `columns.xs ?? 1`。
- `gutter`：数字 / CSS 长度 / 断点映射，或 `[horizontal, vertical]` 二元组；未提供垂直值时垂直间距等同于水平值。水平间距用于计算条目宽度与列偏移，垂直间距用于列内条目间距及容器总高。
- 布局采用贪心最短列：每个条目放入当前累计高度最小的列；`item.column` 可指定优先列（会被限制在有效列数内）。
- 条目通过绝对定位渲染：宽度为 `calc((100% + horizontalGutter) / columns) - horizontalGutter`，左偏移（逻辑属性 `inset-inline-start`）为列宽变量乘以列索引，容器高度为最高列高度减去垂直间距；使用 `--ant-masonry-item-width` CSS 变量配合 RTL（`direction: rtl`）。
- `item.children` 优先；未提供时使用 `itemRender(info)`，参数包含展开后的条目字段及 `index`、`column`。
- 条目高度通过 `getBoundingClientRect()` 实测：客户端 `onSettled` 与 `requestAnimationFrame` 合并测量，监听容器 `ResizeObserver`、窗口 `resize`、容器内 `load`/`error` 事件；`fresh` 为 `true` 时额外为每个条目挂载 `ResizeObserver`，内容高度变化会自动重新布局。
- 服务端与客户端首帧尚无测量结果，所有条目定位为第 0 列且无 `top`/容器高度为 `0px`；客户端挂载后测量并贴上位置与高度（hydration 标记一致）。如内容对首屏高度敏感，可为容器设置最小高度或骨架。

## 响应式列数与布局回调

```tsx
import { createSignal, For } from 'solid-js';
import { Button, Masonry, Space } from 'antd-solid';

function ResponsiveMasonry() {
  const [columns, setColumns] = createSignal(2);
  const [layout, setLayout] = createSignal<string[]>([]);
  const items = [80, 120, 60, 100, 140, 90].map((height, index) => ({
    key: `item-${index}`,
    children: <div style={{ height: `${height}px` }}>Item {index + 1}</div>,
  }));

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Button onClick={() => setColumns(columns() === 2 ? 3 : 2)}>
        切换列数：{columns()}
      </Button>
      <Masonry
        columns={{ xs: 1, sm: 2, md: columns() }}
        gutter={[12, 12]}
        items={items}
        onLayoutChange={(sortInfo) =>
          setLayout(sortInfo.map((item) => `${item.key}:${item.column}`))
        }
      />
      <span>当前列分配：{layout().join(' / ')}</span>
    </Space>
  );
}
```

- `onLayoutChange(sortInfo)`：布局中各条目列索引发生变更时调用，入参为 `items` 顺序的数组，每项为原条目字段展开并附加最终 `column`。当 `items` 为空、尚未完成测量或列分配未变化时不触发；按 `key:column` 签名去重。
- 支持 `className`/`style` 语义插槽（`classNames={{ root, item }}`、`styles={{ root, item }}`，支持函数 `({ props }) => 对象`）及条目自身的 `className`/`style`。

## 动态增删与过渡

```tsx
import { createSignal } from 'solid-js';
import { Button, Masonry, Space } from 'antd-solid';

function DynamicMasonry() {
  const [items, setItems] = createSignal([
    { key: 'a', children: <div style={{ height: '80px' }}>A</div> },
    { key: 'b', children: <div style={{ height: '120px' }}>B</div> },
  ]);
  let seq = 0;
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Space>
        <Button
          onClick={() => {
            seq += 1;
            setItems([...items(), { key: `n-${seq}`, children: <div style={{ height: '90px' }}>N{seq}</div> }]);
          }}
        >
          添加
        </Button>
        <Button danger onClick={() => setItems(items().slice(0, -1))}>
          移除最后一项
        </Button>
      </Space>
      <Masonry columns={3} gutter={[12, 12]} items={items()} fresh />
    </Space>
  );
}
```

- 新增/移动条目使用 `.ant-masonry-item-fade-appear` 入场淡入；被移除的条目会保留一份快照并应用 `.ant-masonry-item-fade-leave` 淡出，约 320ms 后移除（服务端不启动过渡）。
- 非过渡条目带有 `left` / `right` / `top` 过渡，列或高度变化时位置平滑移动（遵循 `motionDurationSlow` token）；`prefers-reduced-motion` 未单独覆盖此过渡。
- `fresh`：为每个条目启用 `ResizeObserver` 监听条目自身尺寸变化，适合图片、折叠内容等高频变化的瀑布流。

## Masonry API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `number \| Partial<Record<Breakpoint, number>>` | `3` | 列数或响应式断点列数映射 |
| `gutter` | `Gutter \| [Gutter, Gutter]` | `0` | 间距：水平/垂直（数字、CSS 长度、断点映射） |
| `items` | `MasonryItemType[]` | `[]` | 瀑布流条目 |
| `itemRender` | `(info: MasonryItemType & { index: number; column: number }) => JSX.Element` | — | 自定义条目渲染（`item.children` 为空时使用） |
| `onLayoutChange` | `(sortInfo: Array<MasonryItemType & { column: number }>) => void` | — | 列分配变更回调 |
| `fresh` | `boolean` | `false` | 监听单个条目尺寸变化 |
| `prefixCls` | `string` | `'ant-masonry'` | 自定义前缀 |
| `class` / `rootClassName` | `string` | — | 根元素类名 |
| `style` | `CSSProperties \| string` | — | 根元素样式 |
| `classNames` / `styles` | `{ root?, item? }` 或 `({ props }) => 对象` | — | 语义化插槽 |
| `id` | `string` | — | 原生 id |
| `onLoad` / `onError` | `(event: Event) => void` | — | 捕获容器内图片等资源加载/失败并重新测量 |
| `ref` | `(el: HTMLDivElement) => void \| { nativeElement?: HTMLDivElement \| null }` | — | 根元素 ref（支持函数或对象形式） |

### MasonryItemType

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string \| number` | 条目 key；缺省使用索引 |
| `column` | `number` | 指定布局到的列索引（0 起，自动夹取到有效列范围） |
| `children` | `JSX.Element` | 条目内容 |
| `data` | `any` | 业务自定义数据（透传到 `itemRender` 与回调） |
| `className` / `style` | `string` / `CSSProperties \| string` | 条目自身的类名/样式（与语义样式合并） |

> 说明：类型中保留了 antd 的 `height` 字段用于兼容，但当前实现以 DOM 实测高度为准，不会直接使用传入的 `height` 数值。

## 主题与样式

样式函数通过 `masonryStyle` 导出，消费 `motionDurationFast` / `motionDurationSlow` / `motionEaseOut` token；支持 `ConfigProvider.direction="rtl"`（根元素添加 `.ant-masonry-rtl`）。条目位置过渡与出现/离开淡入淡出均由组件样式函数生成。

## 差异与注意

- Solid 版直接响应式读取 `items`（组件函数只执行一次），无需 antd 中 `useEffect` 同步 `items` 的中间状态；`columns` 响应当前断点与主题 token。
- `items` 的 `key` 用于测量缓存与过渡识别；替换列表时建议保持稳定 `key`。条目的旧 ref 清理会按元素实例校验，避免同 key 替换时丢失新元素引用。
- 条目定位使用逻辑属性 `inset-inline-start` 以支持 RTL；`left`/`right` 过渡仍按 antd 样式生成。
- 尚未实现独立的键盘导航或虚拟滚动；大数据量场景请自行分页或虚拟化。
- `Masonry` 默认导出为组件，子路径同时导出类型与 `masonryStyle`。
