# Spin 加载中

用于页面和区块的加载中状态。对应 antd v6 `Spin`：支持包裹容器、全屏加载、延迟显示、尺寸、自定义指示器、描述文字、百分比进度与无障碍属性。

## 引入

```ts
import { Spin } from 'antd-solid';
// 或按需
import Spin from 'antd-solid/spin';
```

## 基础用法

```tsx
<Spin />

<Spin size="small" />
<Spin />
<Spin size="large" />

<Spin description="Loading..." />
```

- `spinning` 默认 `true`，设为 `false` 即隐藏指示器。
- `size` 支持 `'small' | 'medium' | 'large' | 'default'`；未传时读取 `ConfigProvider.componentSize`（默认 `medium`）。
- `description` 显示加载文案；旧 `tip` 仍兼容（优先使用 `description`）。
- 默认指示器为四叶旋转 Looper，可通过 `Spin.setDefaultIndicator(element)` 全局替换，或通过 `indicator` 属性局部替换。

## 包裹容器

```tsx
<Spin spinning={loading()}>
  <div class="content">这里是内容区域</div>
</Spin>

<Spin spinning={loading()} description="加载中">
  <Card title="卡片标题">内容</Card>
</Spin>
```

- 传入 `children` 时进入嵌套模式：外层容器保持布局，指示器绝对居中，内容区添加遮罩与 `.ant-spin-container`。
- `spinning` 时根节点附加 `.ant-spin-spinning`，内容变半透明、禁止交互并在上层显示蒙层；`spinning=false` 时不会渲染指示器节点。
- 未传 `children` 且未开启 `fullscreen` 时，为独立模式：根节点自身作为 `.ant-spin-section` 内联展示指示器。
- `wrapperClassName` 为旧版写法，嵌套时附加到根节点（已标记 deprecated）。

## 全屏加载

```tsx
<Spin fullscreen spinning={loading()} />

<Spin fullscreen description="加载数据中...">
  <div />
</Spin>
```

- `fullscreen` 渲染固定全屏遮罩（`.ant-spin-fullscreen`），使用 `colorBgMask` 背景与最高层级。
- 遮罩通过透明度/指针事件过渡显示与隐藏；`spinning=false` 时不可见且不拦截点击。

## 延迟加载

```tsx
<Spin spinning={loading()} delay={300}>
  <div>内容</div>
</Spin>
```

- `delay` 毫秒数：`spinning` 为真时延迟显示指示器，可避免短暂加载态闪烁；关闭时立即隐藏。
- 未传 `delay` 或为 `0` 时立即生效。

## 自定义指示器与百分比

```tsx
<Spin indicator={<LoadingOutlined style={{ 'font-size': '32px' }} spin />} />
<Spin indicator={<span>⏳</span>} />

<Spin percent={45} />
<Spin percent={45} description="上传中" />
<Spin percent="auto" spinning={loading()} />
```

- `indicator` 传入任意 JSX，会被包裹在 `.ant-spin-dot` 中。
- `percent` 支持：
  - 数字：在默认 Looper 旁显示圆形进度环（SVG `progressbar`，`aria-valuenow` 同步）；
  - `'auto'`：`spinning` 时每 200ms 按分段策略自动递增至接近 100%。
- `percent > 0` 时 Looper 淡出隐藏，仅展示进度环；自定义 `indicator` 时仅替换 Looper 部分。
- 进度环使用 `--ant-spin-dot-holder-size` 等 CSS 变量随尺寸响应。

## 全局默认指示器

```ts
import { LoadingOutlined } from '@antd-solid/icons';
import { Spin } from 'antd-solid';

Spin.setDefaultIndicator(<LoadingOutlined spin />);
```

设置后，所有未传 `indicator` 的 `Spin` 默认使用该指示器；传入 `indicator` 时局部覆盖。

## 语义化插槽与样式

```tsx
<Spin
  spinning={loading()}
  description="加载中"
  classNames={({ props }) => ({
    root: 'my-spin',
    section: 'my-spin-section',
    indicator: 'my-spin-indicator',
    description: 'my-spin-description',
    container: 'my-spin-container',
  })}
  styles={{
    root: { color: '#1677ff' },
    section: { padding: '24px' },
    indicator: { 'font-size': '32px' },
  }}
>
  <div>内容</div>
</Spin>
```

- `classNames` / `styles` 支持对象或函数 `({ props }) => 对象`。
- 可用插槽：`root`、`section`、`indicator`、`description`、`container`；兼容 `tip`（映射到描述）与 `mask`（全屏/遮罩）。
- 独立模式根节点自带 `.ant-spin-section`，`section` 插槽样式会合并到根节点。

## 无障碍与 SSR

- 根节点始终带有 `aria-live="polite"` 与 `aria-busy="true" | "false"`。
- 进度环带有 `role="progressbar"`、`aria-valuemin=0`、`aria-valuemax=100`、`aria-valuenow`。
- 可通过 `id`、`ref`（回调）访问根元素；RTL 下添加 `.ant-spin-rtl`。
- 样式导出：`spinStyle`、`prepareSpinToken`；关键帧 `antSpinMove`、`antRotate` 随 SSR 样式抽取。

## Spin API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `spinning` | `boolean` | `true` | 是否为加载中状态 |
| `delay` | `number` | `0` | 延迟显示毫秒数 |
| `size` | `'small' \| 'medium' \| 'large' \| 'default' \| number` | 跟随组件尺寸 | 指示器尺寸 |
| `description` | `JSX.Element` | — | 加载描述文案 |
| `tip` | `JSX.Element` | — | 已废弃，等价 `description` |
| `indicator` | `JSX.Element` | 默认 Looper | 自定义指示器 |
| `fullscreen` | `boolean` | `false` | 全屏加载遮罩 |
| `percent` | `number \| 'auto'` | — | 百分比进度 |
| `children` | `JSX.Element` | — | 被包裹内容 |
| `classNames` / `styles` | 对象或函数 | — | 语义化插槽 |
| `wrapperClassName` | `string` | — | 已废弃，使用 `classNames.root` |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` / `ref` | — | — | 根节点与自定义前缀 |

### 静态方法

| 方法 | 说明 |
| --- | --- |
| `Spin.setDefaultIndicator(element)` | 设置全局默认指示器 JSX |
