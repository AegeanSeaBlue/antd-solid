# Collapse 折叠面板

可以折叠/展开的内容区域。对应 antd v6 的 `Collapse` 与 `Collapse.Panel`，支持 `items` 数据驱动与子节点两种写法、手风琴、受控/非受控、图标位置/自定义图标、边框/幽灵/尺寸与键盘操作。

## 引入

```ts
import { Collapse } from 'antd-solid';
// 或按需
import Collapse from 'antd-solid/collapse';
```

## 基础用法

```tsx
<Collapse defaultActiveKey={['1']} onChange={(keys) => console.log(keys)}>
  <Collapse.Panel key="1" header="Panel 1" extra="Extra">
    Content 1
  </Collapse.Panel>
  <Collapse.Panel key="2" header="Panel 2">
    Content 2
  </Collapse.Panel>
</Collapse>

<Collapse
  items={[
    { key: 'a', label: 'Panel A', children: 'Body A' },
    { key: 'b', label: 'Panel B', children: 'Body B', forceRender: true },
  ]}
/>
```

- `activeKey` 受控 / `defaultActiveKey` 非受控，支持单个 `string | number` 或数组；`onChange` 始终以 `string[]` 回调。
- `accordion` 手风琴模式，一次最多展开一项；再次点击已展开项会清空。
- `items` 优先于子节点；`Collapse.Panel` 为描述符节点，由父级 `Collapse` 解析（需作为直接子节点）。
- `bordered` 默认 `true`；`bordered={false}` 使用 `.ant-collapse-borderless` 风格；`ghost` 透明无边框；`size` 支持 `'small' | 'middle' | 'large'`。
- `expandIconPlacement`（兼容 `expandIconPosition`）支持 `'start' | 'end'`，默认 `'start'`。
- 默认展开图标为 `RightOutlined`，展开时旋转 90°（RTL 为 -90°）；`expandIcon({ isActive, panelKey, collapsible, ...panel })` 可自定义。
- `collapsible` 支持 `'header' | 'icon' | 'disabled'`（全局或面板级）；`'header'` 仅标题可点击，`'icon'` 仅图标可点击，`'disabled'` 禁用。
- 头部支持 Enter / Space 键盘切换，提供 `role`（`button` 或手风琴下的 `tab`）、`tabindex`、`aria-expanded`、`aria-controls`、`aria-disabled`；交互型图标带本地化 `aria-label`（`Text.expand` / `Text.collapse`）。
- `destroyOnHidden`（兼容 `destroyInactivePanel`）为 `true` 时折叠后销毁面板内容；`forceRender` 强制渲染内容。

## 面板与样式

```tsx
<Collapse
  ghost
  expandIconPlacement="end"
  classNames={{ header: 'my-header', body: 'my-body' }}
  styles={{ header: { fontWeight: 600 } }}
>
  <Collapse.Panel
    key="a"
    label="Label"
    showArrow={false}
    collapsible="icon"
  >
    Body
  </Collapse.Panel>
</Collapse>
```

- `classNames` / `styles` 支持 `root`、`header`、`title`、`body`、`extra`、`icon`，面板自身也支持同名语义插槽。

## Collapse API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `activeKey` | `string \| number \| Array<string \| number>` | — | 受控激活项 |
| `defaultActiveKey` | 同上 | — | 非受控初始激活项 |
| `accordion` | `boolean` | `false` | 手风琴模式 |
| `bordered` | `boolean` | `true` | 是否带边框 |
| `ghost` | `boolean` | `false` | 幽灵模式（透明背景） |
| `size` | `'small' \| 'middle' \| 'large'` | `'middle'` | 尺寸 |
| `expandIconPlacement` / `expandIconPosition` | `'start' \| 'end'` | `'start'` | 展开图标位置 |
| `expandIcon` | `(panelProps) => JSX.Element` | — | 自定义展开图标 |
| `collapsible` | `'header' \| 'icon' \| 'disabled'` | — | 全局可折叠区域策略 |
| `destroyOnHidden` / `destroyInactivePanel` | `boolean` | `false` | 折叠时销毁内容 |
| `items` | `CollapseItemType[]` | — | 面板数据 |
| `children` | `JSX.Element` | — | `Collapse.Panel` 子节点 |
| `onChange` | `(keys: string[]) => void` | — | 激活项变化回调 |
| `classNames` / `styles` | `{ root?, header?, title?, body?, extra?, icon? }` | — | 语义化插槽 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `ref` | `(el: HTMLElement) => void` | — | 根元素 ref |

## Collapse.Panel API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `key` / `panelKey` | `string \| number` | — | 面板标识 |
| `header` / `label` | `JSX.Element` | — | 面板标题 |
| `children` | `JSX.Element` | — | 面板内容 |
| `extra` | `JSX.Element` | — | 标题右侧内容 |
| `showArrow` | `boolean` | `true` | 是否显示箭头 |
| `forceRender` | `boolean` | `false` | 强制渲染内容 |
| `collapsible` | `'header' \| 'icon' \| 'disabled'` | — | 面板级折叠策略 |
| `disabled` | `boolean` | `false` | 禁用 |
| `class` / `style` / `classNames` / `styles` | — | — | 类名与样式 |

## 主题与样式

`collapseStyle` 与 `prepareCollapseToken` 从 `antd-solid/collapse` 导出，包含头部/内容 padding、背景、边框、圆角、small/large 尺寸差异、icon 位置、禁用态、borderless、ghost 与 RTL 旋转等规则。
