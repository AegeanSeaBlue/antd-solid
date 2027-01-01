# Alert 警告提示

警告提示，展现需要关注的信息。对应 antd v6 `Alert`：支持 `success` / `info` / `warning` / `error` 四种类型，`outlined` / `filled` 两种变体，标题 + 描述、图标、操作区、可关闭与错误边界。

## 引入

```ts
import { Alert } from 'antd-solid';
// 或按需
import Alert, { AlertErrorBoundary } from 'antd-solid/alert';
```

## 基础用法

```tsx
<Alert title="Success Text" type="success" />
<Alert title="Info Text" type="info" />
<Alert title="Warning Text" type="warning" />
<Alert title="Error Text" type="error" />

<Alert type="success" title="Success Text" description="Success Description" showIcon />
```

- `type` 默认 `'info'`；`banner` 模式默认使用 `'warning'`（显式传 `type` 时以 `type` 为准）。
- `title` 为标题；旧版 `message` 仍兼容（等价于 `title`，已标记 deprecated）。
- `description` 存在时自动添加 `.ant-alert-with-description`，切换为多行布局并展示描述。
- `showIcon` 展示类型图标：`success` → `CheckCircleFilled`、`info` → `InfoCircleFilled`、`warning` → `ExclamationCircleFilled`、`error` → `CloseCircleFilled`。
- `icon` 可完全替换默认图标（渲染到 `.ant-alert-icon` 插槽内）。

## 变体与横幅

```tsx
<Alert type="info" variant="outlined" title="Outlined" />
<Alert type="info" variant="filled" title="Filled" />
<Alert banner title="Banner 顶部公告" />
<Alert banner type="error" title="Banner Error" closable />
```

- `variant` 默认 `'outlined'`：`outlined` 使用类型描边与浅色背景；`filled` 为实心填充背景。
- `banner` 会去掉圆角与边框、黑色文字，并自动显示图标；适合页面顶部全局提示。
- 根元素类名包含 `.ant-alert-{type}`、`.ant-alert-{variant}`，RTL 下附加 `.ant-alert-rtl`。

## 操作区与自定义图标

```tsx
<Alert
  type="warning"
  title="有新的更新"
  description="重启应用后生效"
  action={<button type="button">立即重启</button>}
  icon={<span>★</span>}
/>
```

- `action` 渲染在 `.ant-alert-actions` 中，位于内容区右侧、关闭按钮左侧。
- 设置 `showIcon={false}` 隐藏图标；`banner` 下 `showIcon` 默认 `true`，其它模式默认 `false`。

## 可关闭

```tsx
<Alert title="可关闭" closable />

<Alert
  title="带回调的关闭"
  closable={{
    onClose: () => console.log('close'),
    afterClose: () => console.log('after close'),
  }}
/>

<Alert
  title="自定义关闭图标"
  closable={{ closeIcon: <span>关闭</span> }}
/>

<Alert title="禁用关闭" closable={{ disabled: true }} />
```

- `closable` 支持 `boolean` 或配置对象 `{ closeIcon?, onClose?, afterClose?, disabled?, 'aria-label'?, ...aria }`。
- 关闭时依次添加 `.ant-alert-motion-leave`、`.ant-alert-motion-leave-active` 做高度/透明过渡，过渡结束后移除 DOM 并触发 `afterClose`。
- 禁用时按钮不可点击，且不触发回调。
- 未自定义图标时，关闭按钮的 `aria-label` 读取 locale 的 `Alert.close`（中文「关闭」）。
- 兼容旧 props：`closeText`、`closeIcon`、`onClose`、`afterClose`（均建议迁移到 `closable` 配置）。
- 关闭按钮支持标准 ARIA 属性透传（`aria-expanded`、`aria-controls` 等）。

## 错误边界 Alert.ErrorBoundary

```tsx
<Alert.ErrorBoundary
  title="出错了"
  description="请刷新页面重试"
  type="error"
>
  <ThrowingComponent />
</Alert.ErrorBoundary>
```

`Alert.ErrorBoundary` 基于 Solid 2 的 `<Errored>` 组件实现，子组件抛错时回退渲染 `<Alert>`；支持 `title`、`description`、`type` 等 Alert 属性，默认 `type="error"`、`showIcon`。

## 语义化插槽

```tsx
<Alert
  type="info"
  title="自定义样式"
  description="通过插槽精确控制"
  showIcon
  classNames={({ props }) => ({
    root: 'my-alert',
    title: 'my-title',
    close: 'my-close',
  })}
  styles={(info) => ({
    root: { 'border-radius': '12px' },
    title: { 'font-weight': 600 },
    icon: { 'font-size': info.props.banner ? '14px' : '16px' },
  })}
/>
```

- `classNames` / `styles` 均支持对象或函数 `(info: { props: AlertProps }) => 对象`。
- 可用插槽：`root`、`icon`、`section`、`title`、`description`、`actions`、`close`。

## 主题与 Token

- 组件 Token：`colorError` / `colorErrorBg` / `colorErrorBorder`、`colorInfo*`、`colorSuccess*`、`colorWarning*` 等来自主题派生；可通过 `ConfigProvider theme.components.Alert` 覆盖。
- 样式导出：`alertStyle`、`prepareAlertToken`（`antd-solid/alert`）。
- 支持暗色 / 紧凑算法、RTL、SSR（样式同步注册并随 `extractStyle` 输出）。

## Alert API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'success' \| 'info' \| 'warning' \| 'error'` | `'info'` | 提示类型 |
| `variant` | `'outlined' \| 'filled'` | `'outlined'` | 视觉变体 |
| `title` | `JSX.Element` | — | 标题 |
| `message` | `JSX.Element` | — | 已废弃，等价 `title` |
| `description` | `JSX.Element` | — | 补充描述 |
| `showIcon` | `boolean` | `banner ? true : false` | 是否展示类型图标 |
| `icon` | `JSX.Element` | 类型图标 | 自定义图标 |
| `banner` | `boolean` | `false` | 横幅模式 |
| `action` | `JSX.Element` | — | 操作区 |
| `closable` | `boolean \| AlertClosableConfig` | `false` | 可关闭及配置 |
| `closeText` | `JSX.Element` | — | 已废弃，使用 `closable.closeIcon` |
| `closeIcon` | `JSX.Element \| boolean` | — | 已废弃，使用 `closable.closeIcon` |
| `onClose` | `(e: MouseEvent) => void` | — | 已废弃，使用 `closable.onClose` |
| `afterClose` | `() => void` | — | 已废弃，使用 `closable.afterClose` |
| `classNames` / `styles` | 对象或函数 | — | 语义化插槽 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根节点与自定义前缀 |
| `onMouseEnter` / `onMouseLeave` / `onClick` | 事件 | — | 根节点事件 |
| `ref` | `(el: HTMLElement) => void` | — | 获取根 DOM |

### AlertClosableConfig

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `closeIcon` | `JSX.Element \| boolean` | 自定义关闭按钮内容；`true` 使用默认图标 |
| `onClose` | `(e: MouseEvent) => void` | 点击关闭时触发 |
| `afterClose` | `() => void` | 离场动画结束后触发 |
| `disabled` | `boolean` | 禁用关闭 |
| `aria-label` / `aria-describedby` / `aria-labelledby` / `aria-controls` / `aria-expanded` | 标准 ARIA | 传递给关闭按钮 |
