# Progress 进度条

展示操作的当前进度。对应 antd v6 `Progress`：支持线形、圆形、仪表盘、步骤条，以及渐变、成功轨道、自定义指示器、语义化样式与完整可访问性。

## 引入

```ts
import { Progress } from 'antd-solid';
// 或按需
import Progress from 'antd-solid/progress';
```

## 基础用法

```tsx
<Progress percent={30} />
<Progress percent={50} status="active" />
<Progress percent={70} status="exception" />
<Progress percent={100} />
<Progress percent={50} showInfo={false} />
```

- `type` 默认 `'line'`，可选 `'line' | 'circle' | 'dashboard'`。
- `percent` 自动裁剪到 `0 ~ 100`；达到 `100` 且未显式指定 `status` 时自动切换为 `success`。
- `status` 支持 `'normal' | 'active' | 'exception' | 'success'`：
  - `active` 在线形轨道上渲染流动光效动画；
  - `exception` / `success` 使用对应状态色，并在默认指示器中显示图标（线形使用实心图标，圆形使用描边图标）。
- `showInfo={false}` 隐藏右侧/内部百分比文字。

## 自定义文字与指示器

```tsx
<Progress percent={75} format={(percent) => `${percent} Days`} />
<Progress percent={100} format={() => 'Done'} />
<Progress percent={60} status="exception" format={(p) => `${p}% 失败`} />

<Progress
  percent={80}
  percentPosition={{ align: 'start', type: 'inner' }}
  strokeColor="#1677ff"
/>
<Progress percent={60} percentPosition={{ align: 'center', type: 'outer' }} />
```

- `format(percent, successPercent)` 自定义指示内容；默认是 `${percent}%`。
- `percentPosition` 控制数字位置：
  - `type: 'outer'`（默认）在线形轨道外显示；`align: 'start' | 'center' | 'end'` 控制左右/上下布局（`center` + `outer` 时数字显示在轨道下方）。
  - `type: 'inner'` 显示在轨道内部；轨道颜色较亮时自动切换深色文字。
- 圆形 / 仪表盘类型中，指示内容绝对居中显示；尺寸 ≤ 20 时视为内联小圆并隐藏文字、将文字写入 `title`。

## 圆形与仪表盘

```tsx
<Progress type="circle" percent={75} />
<Progress type="circle" percent={75} size={80} />
<Progress type="circle" percent={100} />
<Progress type="dashboard" percent={30} />
<Progress type="dashboard" percent={70} gapDegree={90} gapPlacement="start" />
<Progress type="circle" percent={40} strokeWidth={12} />
<Progress type="circle" percent={100} format={() => 'Done'} />
```

- `size` 可为数字（圆形直径 / 线形宽度）、`'small'`、`'medium'`、`'default'`、元组 `[width, height]` 或 `{ width?, height? }`。
- 圆形/仪表盘支持 `gapDegree`（缺口角度）与 `gapPlacement`（`'top' | 'bottom' | 'start' | 'end'`）；`dashboard` 默认 `gapDegree=75`、`gapPlacement='bottom'`。
- `gapPosition`（`'top' | 'bottom' | 'left' | 'right'`）为旧版写法，仍兼容，推荐使用 `gapPlacement`。
- `strokeWidth` 未指定时根据尺寸计算（最小 6 的 SVG 百分比宽度）。
- `strokeLinecap` 默认 `'round'`，支持 `'butt' | 'square' | 'round'`；传 `square` / `butt` 时线形自动去圆角。
- 圆形支持 `size={16}` 之类的内联小圆，用于表格行内进度。

## 渐变与分段颜色

```tsx
<Progress percent={50} strokeColor="#1890ff" />

<Progress
  percent={50}
  strokeColor={{ from: '#108ee9', to: '#87d068', direction: 'to right' }}
/>

<Progress
  type="circle"
  percent={75}
  strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
/>

<Progress percent={60} strokeColor={['#108ee9', '#f50']} steps={5} />
```

- `strokeColor` 支持：
  - 字符串：纯色；
  - 渐变对象 `{ from?, to?, direction? }` 或 `{ '0%': color, '100%': color }` 百分比分段；
  - 字符串数组：在步骤条中按步骤着色。
- 线形渐变写入 CSS `--progress-line-stroke-color` 与 `background`；圆形渐变通过 SVG `mask` + `conic-gradient` 渲染，保留文本与无障碍信息。
- `railColor` 设置未填充轨道颜色；旧 `trailColor` 兼容。

## 步骤条

```tsx
<Progress percent={50} steps={5} />
<Progress percent={90} steps={{ count: 6, gap: 4 }} />
<Progress percent={30} steps={4} size="small" />
<Progress percent={60} steps={5} strokeColor="#52c41a" railColor="#f5f5f5" />
```

- `steps` 为数字或 `{ count, gap }`：步骤条按 `rounding`（默认 `Math.round`）计算激活步骤数。
- 步骤条同样支持 `status`、`showInfo`、`format`、`percentPosition`。

## 成功轨道（双段进度）

```tsx
<Progress percent={40} success={{ percent: 70 }} />
<Progress percent={30} success={{ percent: 60, strokeColor: '#52c41a' }} />
<Progress type="circle" percent={30} success={{ percent: 60 }} />
<Progress percent={50} success={{ percent: 80, strokeColor: '#faad14' }} format={(p, s) => `${p}% / ${s}%`} />
```

- `success` 与 `percent` 叠加显示两段进度（`success` 作为背景/第二段轨道），支持独立 `strokeColor`。
- `format` 第二个参数接收成功百分比。

## 尺寸与线宽

```tsx
<Progress percent={50} size="small" />
<Progress percent={50} strokeWidth={16} />
<Progress percent={50} size={[300, 12]} />
<Progress percent={50} size={{ width: 240, height: 10 }} />
<Progress type="circle" percent={50} size={64} strokeWidth={8} />
```

- `size="small"` 会附加 `.ant-progress-small` 并缩小字号/默认粗细。
- 线形 `size` 元组/对象可分别控制宽度与高度；`strokeWidth` 作为高度兜底。
- `width` 为旧版圆形尺寸写法（deprecated），推荐 `size`。

## 语义化插槽与样式

```tsx
<Progress
  percent={60}
  classNames={({ props }) => ({
    root: props.percent >= 100 ? 'is-done' : 'my-progress',
    rail: 'my-rail',
    track: 'my-track',
    indicator: 'my-indicator',
  })}
  styles={(info) => ({
    root: { padding: '8px' },
    track: { 'box-shadow': '0 0 6px #1677ff' },
    indicator: { color: info.props.status === 'exception' ? 'red' : undefined },
  })}
/>
```

- `classNames` / `styles` 支持对象或函数 `({ props }) => 对象`。
- 可用插槽：`root`、`body`、`rail`、`track`、`indicator`。

## 主题、无障碍与 SSR

- 根元素设置 `role="progressbar"`、`aria-valuemin=0`、`aria-valuemax=100`、`aria-valuenow`，可传 `aria-label` / `aria-labelledby`。
- 组件 Token 来自 antd v6 主题（默认进度色 `colorInfo`、成功 `colorSuccess`、错误 `colorError`、轨道 `colorBgTextHover` 等）；可通过 `ConfigProvider theme.components.Progress` 覆盖。
- 样式导出：`progressStyle`、`prepareProgressToken`。
- 支持 RTL（`.ant-progress-rtl`，线形渐变方向翻转）与 SSR 样式提取；关键帧 `antProgressLTRActive`、`antProgressRTLActive` 随样式注册。

## Progress API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'line' \| 'circle' \| 'dashboard'` | `'line'` | 进度类型 |
| `percent` | `number` | `0` | 百分比（越界自动裁剪） |
| `status` | `'normal' \| 'active' \| 'exception' \| 'success'` | 自动 | 状态 |
| `showInfo` | `boolean` | `true` | 是否显示指示内容 |
| `format` | `(percent?, successPercent?) => JSX.Element` | `${percent}%` | 自定义指示内容 |
| `size` | `number \| [number \| string, number] \| 'small' \| 'medium' \| 'default' \| { width?, height? }` | `'medium'` | 尺寸 |
| `strokeWidth` | `number` | 自动 | 线宽（圆形为 SVG 百分比值） |
| `strokeLinecap` | `'butt' \| 'square' \| 'round'` | `'round'` | 线端样式 |
| `strokeColor` | `string \| string[] \| ProgressGradient` | 主题色 | 进度颜色/渐变/分段 |
| `railColor` | `string` | 主题轨道色 | 未填充轨道颜色 |
| `trailColor` | `string` | — | 已废弃，使用 `railColor` |
| `success` | `{ percent?: number; strokeColor?: string }` | — | 成功进度 |
| `steps` | `number \| { count: number; gap: number }` | — | 步骤条 |
| `rounding` | `(step: number) => number` | `Math.round` | 步骤取整 |
| `percentPosition` | `{ align?: 'start' \| 'center' \| 'end'; type?: 'inner' \| 'outer' }` | `{ align: 'end', type: 'outer' }` | 指示内容位置 |
| `gapDegree` | `number` | 圆形 0 / 仪表盘 75 | 缺口角度 |
| `gapPlacement` | `'top' \| 'bottom' \| 'start' \| 'end'` | 仪表盘 `'bottom'` | 缺口方向 |
| `gapPosition` | `'top' \| 'bottom' \| 'left' \| 'right'` | — | 已废弃，使用 `gapPlacement` |
| `width` | `number` | 120 | 已废弃，使用 `size` |
| `classNames` / `styles` | 对象或函数 | — | 语义化插槽 `root/body/rail/track/indicator` |
| `aria-label` / `aria-labelledby` | `string` | — | 无障碍标签 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` / `ref` | — | — | 根节点与自定义前缀 |
