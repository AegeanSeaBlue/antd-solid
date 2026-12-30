# Splitter 分隔面板

自由切分区域的面板组件，包含 `Splitter` 与 `Splitter.Panel`。支持水平/垂直方向、拖拽与触摸调整、最小/最大尺寸、折叠/展开、懒加载预览、语义化 `classNames`/`styles`、RTL 与本地化折叠按钮文案。

## 引入

```ts
import { Splitter } from 'antd-solid';
// 或按需（Panel 同时作为命名导出与 Splitter.Panel 提供）
import Splitter, { Panel } from 'antd-solid/splitter';
```

## 基础用法

```tsx
import { Splitter } from 'antd-solid';

<Splitter style={{ height: '200px' }}>
  <Splitter.Panel defaultSize="40%">面板 1</Splitter.Panel>
  <Splitter.Panel defaultSize="30%">面板 2</Splitter.Panel>
  <Splitter.Panel>面板 3</Splitter.Panel>
</Splitter>;

<Splitter orientation="vertical" style={{ height: '260px' }}>
  <Splitter.Panel defaultSize="50%">上方面板</Splitter.Panel>
  <Splitter.Panel>下方面板</Splitter.Panel>
</Splitter>;
```

- 方向优先级：`orientation` > `vertical` > `layout`（已弃用别名）> `'horizontal'`。`orientation="horizontal"` 为左右排布，`vertical` 为上下排布。
- 只有 `Splitter.Panel` 会被识别为面板（Solid 子节点通过描述符标记解析）；其它非 `Panel` 子节点会被忽略。
- 面板尺寸：`size` 为受控值，`defaultSize` 为非受控初始值；支持数字（px）与字符串（`%`、`px` 或任意 CSS 长度）。未指定的面板自动均分剩余空间。
- 客户端挂载后通过 `getBoundingClientRect` / `ResizeObserver` 与窗口 `resize` 测量容器尺寸并换算 px；SSR 与首帧直接使用配置的 `size`/`defaultSize`，避免访问浏览器 API。
- `min` / `max` 支持数字或百分比字符串；拖拽时会同时约束相邻两个面板的最小/最大尺寸。
- `resizable={false}` 的面板会禁用与其相邻的分隔条拖拽（相邻两个面板都需可调整），并赋予 `aria-disabled="true"`。

## 折叠与自定义图标

```tsx
<Splitter
  collapsible={{ start: true, end: true, showCollapsibleIcon: true, motion: true }}
  style={{ height: '200px' }}
  onCollapse={(collapsed, sizes) => console.log(collapsed, sizes)}
>
  <Splitter.Panel defaultSize={120} collapsible>
    可折叠面板 A
  </Splitter.Panel>
  <Splitter.Panel defaultSize={280} collapsible>
    可折叠面板 B
  </Splitter.Panel>
</Splitter>;

<Splitter
  collapsible={{
    icon: { start: <span>‹</span>, end: <span>›</span> },
  }}
  draggerIcon={<span>⋮</span>}
>
  <Splitter.Panel>自定义图标</Splitter.Panel>
  <Splitter.Panel>内容</Splitter.Panel>
</Splitter>;
```

- `collapsible`：布尔值或配置对象；可全局配置，也可在 `Panel.collapsible` 上单独配置（面板级覆盖全局）。
- 面板级 `collapsible` 支持 `{ start, end, showCollapsibleIcon }`：`start` 控制其起始侧折叠按钮、`end` 控制结束侧折叠按钮。默认 `showCollapsibleIcon` 为 `'auto'`（悬停/聚焦对应分隔条时显示；无 hover 设备常显），也可设为 `true` 或 `false`。
- 折叠/展开按钮支持点击与键盘（Enter / Space），带 `role="button"`、`tabindex={0}` 与 `aria-label`；文案读取 locale 的 `Splitter.toggleStartPanel` / `Splitter.toggleEndPanel`（zh_CN 为「切换起始面板」「切换结束面板」，en_US 为英文），自定义图标若自带 `aria-label` 则优先使用。
- `collapsible.motion` 为 `true` 时为折叠/展开添加 `flex-basis` 过渡（默认关闭）；`collapsible.icon.start/end` 可自定义折叠图标（支持旧别名 `collapsibleIcon`），`draggerIcon` 自定义拖拽条图标。
- 折叠/展开会依次触发 `onResize(sizes)`、`onResizeEnd(sizes)`、`onCollapse(collapsed, sizes)`，并记录折叠前尺寸以便恢复。

## 拖拽、懒加载预览与事件

```tsx
import { createSignal } from 'solid-js';
import { Splitter } from 'antd-solid';

function ResizableSplitter() {
  const [sizes, setSizes] = createSignal([0, 0]);
  return (
    <Splitter
      lazy
      style={{ height: '200px' }}
      onResizeStart={(next) => console.log('start', next)}
      onResize={(next) => setSizes(next)}
      onResizeEnd={(next) => setSizes(next)}
      onDraggerDoubleClick={(index) => console.log('双击第', index, '条分隔条')}
    >
      <Splitter.Panel defaultSize={120} min={60} max={240}>
        左侧
      </Splitter.Panel>
      <Splitter.Panel defaultSize={320} min={100}>
        右侧 {sizes().join(' / ')}
      </Splitter.Panel>
    </Splitter>
  );
}
```

- 拖拽支持鼠标（`mousedown` → 窗口 `mousemove` / `mouseup`）与单指触摸（`touchstart` → `touchmove` / `touchend`/`touchcancel`）；拖拽期间渲染遮罩 `.ant-splitter-mask` 防止误选。
- 事件尺寸均为当前所有面板的 px 数组：`onResizeStart(sizes)`、`onResize(sizes)`、`onResizeEnd(sizes)`；`lazy` 拖拽过程中不触发 `onResize`，仅显示预览条（CSS 变量 `--ant-splitter-bar-preview-offset`），释放时提交并调用 `onResizeEnd(sizes)`。
- 双击分隔条触发 `onDraggerDoubleClick(index)`；双击间隔小于 300ms 时会忽略第二次 `mousedown` 以防止误启动拖拽。
- 分隔条 `.ant-splitter-bar-dragger` 具有 `role="separator"`、`aria-orientation`（水平布局为 `vertical`，垂直布局为 `horizontal`）、`aria-valuenow/min/max` 与 `aria-disabled`。
- `destroyOnHidden`：面板折叠或尺寸为 0 时隐藏其子内容（可全局或在 `Panel` 上单独配置）。
- RTL：`ConfigProvider.direction="rtl"` 时添加 `.ant-splitter-rtl`，水平拖拽方向与起始/结束折叠方向自动反转。

## 语义化 classNames / styles

```tsx
<Splitter
  class="my-splitter"
  rootClassName="custom-root"
  classNames={{
    root: 'sem-root',
    panel: 'sem-panel',
    dragger: { default: 'sem-dragger', active: 'sem-dragger-active' },
  }}
  styles={{
    root: { background: '#fff' },
    panel: { padding: '12px' },
    dragger: { default: { width: '4px' }, active: { width: '6px' } },
  }}
>
  <Splitter.Panel>A</Splitter.Panel>
  <Splitter.Panel>B</Splitter.Panel>
</Splitter>
```

- `classNames` / `styles` 支持对象或函数 `({ props }) => object`；`dragger` 可传字符串或 `{ default, active }`。
- 样式优先级：`styles.root` 与 `style` 合并；面板样式为 `styles.panel` / `Panel.style` / 内部 `flex-basis` 合并（内部尺寸样式优先）。

## Splitter API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 分割方向（优先于 `vertical` / `layout`） |
| `vertical` | `boolean` | — | 兼容旧写法的垂直方向开关 |
| `layout` | `'horizontal' \| 'vertical'` | — | 已弃用，请使用 `orientation` |
| `collapsible` | `boolean \| { start?, end?, showCollapsibleIcon?, motion?, icon?: { start?, end? } }` | — | 全局折叠配置 |
| `collapsibleIcon` | `{ start?: JSX.Element; end?: JSX.Element }` | — | 已弃用，请使用 `collapsible.icon` |
| `destroyOnHidden` | `boolean` | `false` | 面板隐藏时销毁内容 |
| `lazy` | `boolean` | `false` | 拖拽时仅显示预览条，释放时提交 |
| `draggerIcon` | `JSX.Element` | — | 自定义拖拽条图标 |
| `onResizeStart` | `(sizes: number[]) => void` | — | 开始拖拽 |
| `onResize` | `(sizes: number[]) => void` | — | 拖拽中尺寸变化（非 lazy） |
| `onResizeEnd` | `(sizes: number[]) => void` | — | 结束拖拽 / lazy 提交 / 折叠展开 |
| `onCollapse` | `(collapsed: boolean[], sizes: number[]) => void` | — | 折叠状态变化 |
| `onDraggerDoubleClick` | `(index: number) => void` | — | 双击分隔条 |
| `prefixCls` | `string` | `'ant-splitter'` | 自定义前缀 |
| `class` / `rootClassName` | `string` | — | 根元素类名 |
| `style` | `CSSProperties \| string` | — | 根元素样式 |
| `classNames` / `styles` | 对象或 `({ props }) => 对象` | — | 语义化插槽 |
| `ref` | `(el: HTMLDivElement) => void \| { nativeElement?: HTMLDivElement \| null }` | — | 根元素 ref（支持函数或对象形式） |
| `children` | `JSX.Element` | — | `Splitter.Panel` 列表 |

## Splitter.Panel API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number \| string` | — | 受控面板尺寸（px 或 `%` 等） |
| `defaultSize` | `number \| string` | — | 非受控初始尺寸 |
| `min` / `max` | `number \| string` | — | 最小/最大尺寸（数字或 `%` 字符串） |
| `collapsible` | `boolean \| { start?, end?, showCollapsibleIcon? }` | — | 面板级折叠配置 |
| `resizable` | `boolean` | `true` | 是否允许拖拽调整 |
| `destroyOnHidden` | `boolean` | 继承 `Splitter` | 隐藏时销毁内容 |
| `class` / `style` | `string` / `CSSProperties \| string` | — | 面板类名/样式 |
| `children` | `JSX.Element` | — | 面板内容 |

## 主题与 Token

样式基于 alias token（`colorFill`、`controlItemBgHover`、`controlItemBgActive`、`controlItemBgActiveHover`、`colorPrimary`、`colorText`、`borderRadiusXS`、`fontSizeSM`、`controlHeightSM`、`zIndexPopupBase` 等）与 Splitter 组件 token：

| 组件 token | 默认值 | 说明 |
| --- | --- | --- |
| `splitBarSize` | `2` | 分隔条视觉宽度 |
| `splitTriggerSize` | `6` | 可拖拽命中区域尺寸 |
| `resizeSpinnerSize` | `20` | 拖拽中心圆点尺寸 |
| `splitBarDraggableSize` | `resizeSpinnerSize`（20） | 可拖拽圆点高度/宽度 |

可通过 `theme.components.Splitter` 覆盖（如 `{ splitBarSize: 4, splitTriggerSize: 8 }`）。样式函数与准备函数分别导出为 `splitterStyle` 与 `prepareSplitterToken`。

## 差异与注意

- 仅支持 `Splitter.Panel` 作为面板子节点；不会像 React 版那样检查任意子元素的 props，非 `Panel` 节点会被忽略。
- `layout` 与 `collapsibleIcon` 为兼容别名保留；新代码请使用 `orientation` 与 `collapsible.icon`。
- 折叠条支持 Enter/Space 键盘操作；拖拽条本身暂无方向键调整尺寸的键盘实现。
- `splitterStyle` 为 Solid-first 样式函数（token 为传入参数），`prepareSplitterToken` 可用于组合自定义 token。
- SSR 首屏面板按 `size` / `defaultSize` 渲染，容器实际 px 尺寸测量与拖拽监听均在客户端 `onSettled` 之后进行。
