# Button 按钮

按钮用于触发操作。antd-solid 的 `Button` 对齐 antd v6.7.5 的 variant/color 样式体系与交互细节，支持 `type` 预设与 `variant` + `color` 自由组合、两汉字自动间距、可配置 loading 与点击波纹（Wave），并完整响应主题 token 与暗色/紧凑算法。

## 引入

```ts
import { Button } from 'antd-solid';
// 或按需
import Button from 'antd-solid/button';
```

## 基础用法

```tsx
import { Button, Space } from 'antd-solid';

<Space wrap>
  <Button type="primary">Primary</Button>
  <Button>Default</Button>
  <Button type="dashed">Dashed</Button>
  <Button type="text">Text</Button>
  <Button type="link" href="#docs">Link</Button>
  <Button danger>Danger</Button>
  <Button loading>Loading</Button>
</Space>;
```

## type / variant / color

- `type` 是预设组合：`default` → `(default, outlined)`，`primary` → `(primary, solid)`，`dashed` → `(default, dashed)`，`text` → `(default, text)`，`link` → `(link, link)`。
- `variant` + `color` 可自由组合（优先级高于 `type` 的默认值；两者同时给出时直接使用）：`variant` 为 `outlined | dashed | solid | filled | text | link`，`color` 为 `default | primary | danger | link` 或 13 个预设色。
- `danger` 在 `type`/`variant` 基础上切换为 `danger` 配色。
- `ghost` 会把 `solid` 变体降级为 `outlined`（透明背景）；`text`/`link` 变体不添加 `ant-btn-background-ghost` 类。

```tsx
<Space wrap>
  <Button color="purple" variant="filled">Purple Filled</Button>
  <Button color="green" variant="outlined">Green Outlined</Button>
  <Button color="cyan" variant="solid">Cyan Solid</Button>
  <Button color="orange" variant="text">Orange Text</Button>
  <Button color="blue" variant="dashed">Blue Dashed</Button>
  <Button color="magenta" variant="link">Magenta Link</Button>
</Space>
```

## 形状、尺寸、图标与中文间距

```tsx
import { SearchOutlined, PlusOutlined } from '@antd-solid/icons';

<Space wrap>
  <Button type="primary" icon={<SearchOutlined />}>搜索</Button>
  <Button icon={<PlusOutlined />} iconPlacement="end">添加</Button>
  <Button type="primary" shape="round">Round</Button>
  <Button type="primary" shape="circle" icon={<SearchOutlined />} />
  <Button size="large">Large</Button>
  <Button size="small">Small</Button>
  <Button type="primary" block>Block 占满整行</Button>
  <Button autoInsertSpace={false}>确定</Button>
</Space>;
```

- `shape`: `default | round | circle | square`；`circle` 生成 `ant-btn-circle`，`round` 生成 `ant-btn-round`，`square` 不生成额外 shape 类（保持默认圆角）；无 children 且存在 `icon`/loading 时自动加 `ant-btn-icon-only`。
- `iconPlacement`: `start`（默认）或 `end`；`end` 时 DOM 仍按「图标 → 内容」顺序渲染并添加 `ant-btn-icon-end`，由 `flex-direction: row-reverse` 完成视觉反转，与 antd 一致。`iconPosition` 保留为兼容别名（`iconPlacement` 优先）。
- `autoInsertSpace`: 默认 `true`。当只有一个纯文本子节点、没有 `icon`、且 variant 不是 `text`/`link` 时，两个汉字会自动插入空格（`确定` → `确 定`），对应 antd 的行为；传 `false` 可关闭。
- `size` 默认取 `ConfigProvider.componentSize`，否则 `middle`；`block` 宽度 100%。
- 字符串子节点会包一层 `<span>`，数字子节点保持文本节点；多个相邻的文本/数字子节点会合并后渲染。

## 加载状态

```tsx
<Space wrap>
  <Button type="primary" loading>默认 loading</Button>
  <Button loading={{ delay: 300 }}>延迟 300ms 才显示 loading</Button>
  <Button
    loading={{ icon: <SearchOutlined /> }}
    icon={<PlusOutlined />}
  >
    loading 时替换图标
  </Button>
</Space>
```

- `loading` 支持 `boolean` 或 `{ delay?: number; icon?: JSX.Element }`。
- loading 时显示 `LoadingOutlined`（或自定义 `loading.icon`）并阻止点击；此时 `icon` 会被 loading 图标替换，不作为普通图标显示。
- 默认 loading 图标外层带 `ant-btn-icon ant-btn-loading-icon` 类，可用于 loading 过渡动画；自定义 loading 图标只带 `ant-btn-icon`。

## Wave 波纹效果

从 `antd-solid` 引入的 `Button` 默认在点击时播放 antd 同款 Wave 波纹，样式使用与 Button 相同的 CSS-in-JS 缓存，支持 SSR 提取。波纹颜色取按钮边框/背景色中的有效颜色，`solid` 按钮取主色，`outlined`/`dashed` 取边框色。

- 以下情况不触发波纹：`disabled`、`loading`、`type="text"`/`"link"`、`variant="text"`/`"link"`、以及传入 `href` 的链接按钮（与 antd 保持一致）。
- 可通过 `ConfigProvider` 的 `wave` 配置全局禁用、替换实现或调整触发事件：

```tsx
<ConfigProvider wave={{ disabled: true }}>
  <Button type="primary">无波纹</Button>
</ConfigProvider>

<ConfigProvider
  wave={{
    triggerType: 'mousedown',
    showEffect: (target, info) => {
      // info: { className, hashId, token, component, event, rootPrefixCls, ... }
      console.log('wave', target, info.className);
    },
  }}
>
  <Button type="primary">自定义波纹</Button>
</ConfigProvider>
```

`wave` 配置也会在嵌套 `ConfigProvider` 中浅合并，详见 [ConfigProvider](../components/config-provider.md)。

## 链接按钮

```tsx
<Button type="link" href="https://example.com" target="_blank">
  打开链接
</Button>
<Button href="#disabled" disabled>
  禁用链接
</Button>
```

`href !== undefined` 时渲染 `<a>`：

- 启用时默认 `tabindex="0"`、`aria-disabled="false"`，`target`/`rel` 透传；
- 禁用时移除 `href`、设置 `tabindex="-1"`、`aria-disabled="true"` 并添加 `ant-btn-disabled` 类，点击会阻止默认行为且不触发 `onClick`；
- 链接按钮不触发 Wave 波纹。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'default' \| 'primary' \| 'dashed' \| 'text' \| 'link'` | `'default'` | 预设按钮类型 |
| `variant` | `'outlined' \| 'dashed' \| 'solid' \| 'filled' \| 'text' \| 'link'` | 由 `type` 推导 | 变体 |
| `color` | `'default' \| 'primary' \| 'danger' \| 'link' \| 预设色` | 由 `type` 推导 | 颜色 |
| `danger` | `boolean` | `false` | 危险按钮 |
| `ghost` | `boolean` | `false` | 幽灵按钮（solid 降级为 outlined） |
| `shape` | `'default' \| 'round' \| 'circle' \| 'square'` | `'default'` | 形状 |
| `size` | `'large' \| 'middle' \| 'small'` | `ConfigProvider.componentSize` / `'middle'` | 尺寸 |
| `block` | `boolean` | `false` | 占满整行 |
| `loading` | `boolean \| { delay?: number; icon?: JSX.Element }` | `false` | 加载中；可延迟显示并使用自定义图标 |
| `disabled` | `boolean` | `false` | 禁用 |
| `icon` | `JSX.Element` | — | 图标 |
| `iconPlacement` | `'start' \| 'end'` | `'start'` | 图标位置（推荐） |
| `iconPosition` | `'start' \| 'end'` | — | 已废弃的兼容别名，`iconPlacement` 优先 |
| `autoInsertSpace` | `boolean` | `true` | 两个汉字之间自动插入空格 |
| `autoFocus` | `boolean` | `false` | 初次挂载后聚焦（仅客户端） |
| `tabIndex` | `number` | `<a>` 默认 `0`，`<button>` 透传 | 键盘焦点顺序 |
| `htmlType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 `type`（仅 `<button>`） |
| `href` | `string` | — | 传入（含空字符串）后渲染为 `<a>` |
| `target` | `string` | — | `<a>` 的 target |
| `rel` | `string` | — | `<a>` 的 rel |
| `prefixCls` | `string` | `'ant-btn'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式 |
| `children` | `JSX.Element` | — | 子节点 |
| `id` / `title` / `name` / `value` | `string` | — | 透传原生属性（`name`/`value` 仅 button） |
| `onClick` | `(event: MouseEvent) => void` | — | 点击回调；禁用或 loading 时不触发 |
| `ref` | `(el: HTMLElement) => void` | — | 函数 ref（`a` 或 `button`） |

## 主题与 CSS 变量

- 组件 token（可用 `theme.components.Button` 覆盖）：`fontWeight`、`iconGap`、`defaultShadow`、`primaryShadow`、`dangerShadow`、`paddingInline`、`paddingInlineSM`、`paddingInlineLG`、`paddingBlock`、`paddingBlockSM`、`paddingBlockLG`、`contentFontSize`、`contentFontSizeSM`、`contentFontSizeLG`、`contentLineHeight`、`primaryColor`、`dangerColor`、`solidTextColor`、`defaultGhostColor`、`ghostBg`、`defaultGhostBorderColor`、`default*`、`textHoverBg`、`linkHoverBg`、`defaultBgDisabled`、`dashedBgDisabled` 以及预设色 `*ShadowColor`。
- 依赖的主要 alias token：`colorPrimary*`、`colorBgContainer`、`colorText*`、`colorBorderDisabled`、`controlHeight*`、`borderRadius*`、`motionDurationMid`、`motionDurationSlow`、`motionEaseInOut`、`opacityLoading`、`controlOutline*`、`lineWidth`、`lineType`、`lineWidthFocus`、`fontFamily`、`colorBgSolid*` 等。
- 组件样式通过 CSS 变量驱动，便于业务覆盖或扩展新配色：

```css
.my-btn {
  --ant-btn-color-base: #13c2c2;
  --ant-btn-color-hover: #36cfc9;
  --ant-btn-color-active: #08979c;
  --ant-btn-color-light: #e6fffb;
  --ant-btn-color-light-hover: #b5f5ec;
  --ant-btn-color-light-active: #87e8de;
  --ant-btn-shadow: none;
}
```

完整变量还包括 `--ant-btn-border-width`、`--ant-btn-border-style`、`--ant-btn-border-color*`、`--ant-btn-text-color*`、`--ant-btn-bg-color*`、`--ant-btn-solid-bg-color*`、`--ant-btn-shadow`。默认样式包含 `font-family`、`box-sizing: border-box`、`gap: 8px`，不设置固定 `line-height`，与 antd v6.7.5 保持一致。

## 差异与注意

- 不提供 `className`，使用 `class`；不提供 antd v6 的 `classNames` / `styles` 语义化插槽。
- 不提供 `Button.Group` / `Button.__ANT_BUTTON` / `Space.Compact`（计划中）。
- `autoInsertSpace` 仅对纯文本子节点生效；若把两个汉字包在 JSX 元素内（如 `<span>确定</span>`），不会拆字加空格，这是 Solid 原生子节点模型的已知差异。
- `ConfigProvider` 暂无 antd 的 `button` 组件级配置（如全局 `autoInsertSpace`、`loadingIcon`、`shape`）；可通过 `theme.components.Button` 覆盖样式 token。
- `Wave` 每次触发都会新插入一个 `.ant-wave` 节点并按 antd 的 `box-shadow`/`opacity` 过渡播放，约 5.1s 兜底清理；`prefers-reduced-motion` 下仍保留 antd v6 的 Wave 行为（antd 未对 Wave 关闭动画）。
- 暗色/主题切换时 class 中的 `css-<hash>` 会变化，样式自动更新；详情见 [theme.md](../theme.md)。
