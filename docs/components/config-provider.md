# ConfigProvider 全局配置

为组件树提供统一的主题 token、语言包、前缀类名、组件尺寸、文本方向与浮层容器。所有配置通过 Solid 响应式信号读取，传入信号值即可实时切换主题与语言。

## 引入

```ts
import { ConfigProvider } from 'antd-solid';
// 或按需
import { ConfigProvider } from 'antd-solid/config-provider';
```

## 基础用法

```tsx
import { createSignal } from 'solid-js';
import {
  ConfigProvider,
  Button,
  Input,
  darkAlgorithm,
  defaultAlgorithm,
} from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';
import enUS from 'antd-solid/locale/en_US';

function App() {
  const [dark, setDark] = createSignal(false);
  const [locale, setLocale] = createSignal(zhCN);

  return (
    <ConfigProvider
      prefixCls="ant"
      componentSize="middle"
      direction="ltr"
      locale={locale()}
      theme={{
        algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#1677ff', borderRadius: 8 },
        components: {
          Button: { fontWeight: 600 },
          Input: { paddingInline: 14 },
        },
        inherit: true,
      }}
    >
      <div style={{ padding: '24px' }}>
        <Input allowClear defaultValue="Hello" />
        <Button
          type="primary"
          onClick={() => setDark(!dark())}
          style={{ 'margin-left': '8px' }}
        >
          切换主题
        </Button>
        <Button
          onClick={() => setLocale(locale().locale === 'zh-CN' ? enUS : zhCN)}
          style={{ 'margin-left': '8px' }}
        >
          切换语言
        </Button>
      </div>
    </ConfigProvider>
  );
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prefixCls` | `string` | `'ant'` | 类名前缀；组件默认类名基于它生成（如 `ant-btn`、`ant-input`） |
| `theme` | `ThemeConfig` | `{}` | `token`、`algorithm`、`components`、`inherit`，详见 [theme.md](../theme.md) |
| `locale` | `Locale` | `enUS` | 语言包，详见 [i18n.md](../i18n.md) |
| `componentSize` | `'small' \| 'middle' \| 'large'` | `undefined` | 组件默认尺寸（Button、Input 消费） |
| `direction` | `'ltr' \| 'rtl'` | `'ltr'` | 文本方向；影响布局类（如 Button 附加 `-rtl`） |
| `wave` | `WaveConfig` | `undefined` | 全局 Wave 波纹配置：`disabled`、`showEffect(target, info)`、`triggerType` |
| `getPopupContainer` | `(triggerNode?: HTMLElement) => HTMLElement` | 父元素或 `document.body` | 浮层挂载容器（后续浮层组件使用） |
| `children` | `JSX.Element` | — | 子节点 |

## 嵌套与继承

```tsx
<ConfigProvider theme={{ token: { colorPrimary: '#1677ff' }, algorithm: defaultAlgorithm }}>
  <ConfigProvider theme={{ token: { borderRadius: 4 } }}>
    {/* 继承父级 colorPrimary 与算法，并覆盖 borderRadius */}
    <Button type="primary">嵌套按钮</Button>
  </ConfigProvider>
  <ConfigProvider theme={{ inherit: false, token: { colorPrimary: '#722ed1' } }}>
    {/* 不继承父级，重置为默认后仅应用这里的配置 */}
    <Button type="primary">重置按钮</Button>
  </ConfigProvider>
</ConfigProvider>
```

- 默认 `inherit: true`：合并父级 `token`、`algorithm`（子级给出时使用子级配置）与 `components`。
- `inherit: false`：完全从默认 seed 与默认算法开始。
- 只传 `locale` 的嵌套 `ConfigProvider` 会继承父级主题配置。

## Wave 波纹配置

`wave` 控制所有使用 Wave 的组件（目前为 `Button`）。嵌套 `ConfigProvider` 会与父级配置浅合并，只覆盖给出的字段。

```tsx
<ConfigProvider
  wave={{
    // 可选：'click'（默认）| 'mousedown' | 'mouseup' | 'pointerdown' | 'pointerup'
    triggerType: 'click',
    // 可选：全局关闭波纹
    disabled: false,
    // 可选：替换内置波纹实现
    showEffect: (target, info) => {
      // target 为触发波纹的按钮元素
      // info: { className, hashId, token, component, event, rootPrefixCls, colorSource?, color?, quick? }
      console.log('wave on', target, info.component, info.className);
    },
  }}
>
  <Button type="primary">点击查看波纹</Button>
</ConfigProvider>
```

- `wave.className` 即 `info.className`（如 `ant-wave css-xxxx`），可直接用于自定义波纹节点；`hashId` 是 Wave 样式作用域类。
- Wave 样式与 Button 样式共用同一 `StyleProvider` 缓存，SSR 时会随组件一起被 `extractStyle` 提取；即使设置 `wave={{ disabled: true }}` 也不会产生副作用。
- 不传 `showEffect` 时使用内置实现：点击后插入绝对定位的 `.ant-wave` 节点并播放 `box-shadow` / `opacity` 过渡，约 5.1s 兜底移除；`triggerType` 决定监听的原生事件（默认 `click`）。
- 链接按钮（`href`）、`text`/`link` variant、禁用与 loading 状态不会触发 Wave，与 antd 一致。

## 在组件中读取配置

```tsx
import { useConfig, useToken } from 'antd-solid';

function Panel() {
  const config = useConfig();
  const token = useToken();

  return (
    <div style={{ background: token().colorBgContainer }}>
      前缀：{config.prefixCls}，尺寸：{config.componentSize ?? 'middle'}
    </div>
  );
}
```

`ConfigContextValue` 字段（均为响应式 getter）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `prefixCls` | `string` | 当前全局前缀 |
| `direction` | `'ltr' \| 'rtl'` | 当前方向 |
| `componentSize` | `'small' \| 'middle' \| 'large' \| undefined` | 默认尺寸 |
| `locale` | `Locale` | 当前语言包 |
| `token` | `AliasToken` | 当前派生后的全部 token |
| `themeConfig` | `ThemeConfig` | 当前合并后的主题配置 |
| `themeToken` | `Record<string, any>` | seed 覆盖 token |
| `themeAlgorithm` | `ThemeConfig['algorithm']` | 当前算法 |
| `componentOverrides` | `Record<string, Record<string, any>>` | 组件级覆盖 |
| `wave` | `WaveConfig \| undefined` | 合并后的 Wave 配置 |
| `getPrefixCls(suffix?, customizePrefixCls?)` | `(suffix?: string, customizePrefixCls?: string) => string` | 生成组件前缀类名（如 `getPrefixCls('btn')` → `ant-btn`） |
| `getPopupContainer(triggerNode?)` | `(triggerNode?: HTMLElement) => HTMLElement` | 获取浮层容器 |

`useConfig()` 返回上下文对象本体（带响应式 getter）；`useToken()` 返回 `Accessor<AliasToken>`，调用 `token()` 读取。`useConfig()` 在 `ConfigProvider` 外使用时会得到默认配置（`prefixCls: 'ant'`、默认亮色 token、`enUS`）。

## 导出工具

- `ConfigProvider`、`ConfigContext`、`useConfig`、`useToken`、`getDesignToken`、`theme`。
- `getDesignToken(config?)`：在组件外计算主题 token。
- `theme`：聚合 `defaultAlgorithm`、`darkAlgorithm`、`compactAlgorithm`、`getDesignToken`、`useToken` 等。

## 差异与注意

- 不提供 `className` 等 React 属性；`ConfigProvider` 本身不渲染 DOM，仅提供 Context。
- 不提供 antd 的 `ConfigProvider.config()` 静态方法及 `modal`/`popup` 专属配置。
- 尚未提供 antd 的组件级默认配置对象（如 `button={{ autoInsertSpace, loadingIcon, shape }}`、`input={{ ... }}`）；`wave` 已按 antd 语义单独实现。
- 尚未实现 `theme.cssVar`、`token` 合并模式（`override`/`merge` 字符串语义）。
- 若需将样式缓存按请求/作用域隔离，请额外使用 `@antd-solid/cssinjs` 的 `<StyleProvider cache>`（`StyleProvider` 不负责主题配置）。
