# App 包裹组件

`App` 为应用提供统一的上下文根组件，计划承载 `message`、`notification`、`modal` 的实例 API 与样式容器。当前版本已完成上下文、`useApp()`、根容器 `.ant-app` 及主题样式；浮层类反馈组件尚未实现，`message`/`notification`/`modal` 目前返回安全占位句柄，可在 SSR 阶段安全调用。

## 引入

```ts
import { App, useApp } from 'antd-solid';
// 或按需
import App, { AppContext, useApp } from 'antd-solid/app';
```

## 基础用法

```tsx
import { App, Button, useApp } from 'antd-solid';

function SaveButton() {
  const { message } = useApp();
  return (
    <Button
      type="primary"
      onClick={() => {
        const hide = message.loading('保存中...');
        // 当前为占位句柄，不会显示浮层；API 形态与 antd 保持一致
        setTimeout(() => hide.destroy(), 1000);
      }}
    >
      保存
    </Button>
  );
}

export default function Page() {
  return (
    <App>
      <SaveButton />
    </App>
  );
}
```

也可以使用静态方法 `App.useApp()`（等同 `useApp`）。

## 占位句柄行为

当前 `message` / `notification` / `modal` 的方法：

- 返回 `MessageHandle`：`{ key: string; destroy(): void; then(resolve): Promise<void> }`。
- `open`、`success`、`error`、`info`、`warning`、`loading`、`destroy`（notification）以及 `modal` 的 `info`/`success`/`error`/`warning`/`confirm` 均返回新的占位句柄；`destroy()` 为空操作。
- `then(resolve)` 立即以句柄调用 `resolve` 并返回已解决的 Promise，便于 `await message.success(...)` 形态的代码迁移；不会显示任何 UI。
- 因为不访问 `document`/`window`，在 SSR 中调用不会报错。

## API

### App Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `component` | `string \| ((props: any) => JSX.Element)` | `'div'` | 自定义根元素 |
| `message` | `{ maxCount?: number; top?: number \| string }` | — | 预留消息配置（当前仅保留类型） |
| `notification` | `{ placement?: ...; maxCount?: number }` | — | 预留通知配置（当前仅保留类型） |
| `prefixCls` | `string` | `'ant-app'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式 |
| `id` | `string` | — | 原生 id |
| `children` | `JSX.Element` | — | 子节点 |

### useApp()

返回 `AppContextValue`：

```ts
interface AppContextValue {
  message: MessageInstance;
  notification: NotificationInstance;
  modal: ModalInstance;
}
```

必须在 `<App>` 子树内调用；在 `App` 外调用会得到 `undefined` 上下文（与 Solid `createContext` 默认值行为一致，当前未抛错，但访问方法会失败）。后续版本会提供明确错误提示。

### 句柄类型

```ts
interface MessageHandle {
  key: string;
  destroy: () => void;
  then: (resolve: (handle: MessageHandle) => any) => Promise<void>;
}

interface MessageInstance {
  open: (config: any) => MessageHandle;
  success: (content: any, duration?: number) => MessageHandle;
  error: (content: any, duration?: number) => MessageHandle;
  info: (content: any, duration?: number) => MessageHandle;
  warning: (content: any, duration?: number) => MessageHandle;
  loading: (content: any, duration?: number) => MessageHandle;
  destroy: (key?: string) => void;
}

interface NotificationInstance {
  open: (config: any) => MessageHandle;
  success: (config: any) => MessageHandle;
  error: (config: any) => MessageHandle;
  info: (config: any) => MessageHandle;
  warning: (config: any) => MessageHandle;
  destroy: (key?: string) => void;
}

interface ModalInstance {
  info: (config: any) => MessageHandle;
  success: (config: any) => MessageHandle;
  error: (config: any) => MessageHandle;
  warning: (config: any) => MessageHandle;
  confirm: (config: any) => MessageHandle;
  destroy: (key?: string) => void;
}
```

## 主题

`.ant-app` 容器消费 alias token：`colorText`、`fontSize`、`lineHeight`、`fontFamily`、`colorBgContainer` 等；随 `ConfigProvider` 主题响应式切换。可使用 `theme.components.App` 覆盖。

## 差异与注意

- **`message` / `notification` / `modal` 尚无 UI**：本版本只提供稳定占位句柄，真正的浮层渲染与静态函数式 API（`message.success(...)` 独立调用）将在 M3 反馈组件里程碑实现。
- `AppProps.message` / `notification` 当前不产生效果。
- 不提供 React 版 `message.useMessage()` / `notification.useNotification()` / `Modal.useModal()` 的 hook 别名；请使用 `useApp()` 或 `App.useApp()`。
