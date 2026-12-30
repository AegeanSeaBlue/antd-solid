# 主题与 Token

antd-solid 复用 antd v6 的三层 token 体系：

```
Seed Token（种子） → Map Token（算法派生） → Alias Token（别名，组件样式直接消费）
```

所有 token 都由 `ConfigProvider` 响应式计算。组件通过 `genStyleHooks` 订阅 token，token 变化时会生成新的 hashId 与 CSS 片段并注入页面，无需刷新。

## 快速配置

```tsx
import { ConfigProvider, Button, darkAlgorithm, compactAlgorithm } from 'antd-solid';

<ConfigProvider
  theme={{
    token: {
      colorPrimary: '#1677ff',
      borderRadius: 8,
      fontSize: 14,
      fontFamily: "'PingFang SC', system-ui, sans-serif",
    },
    algorithm: [darkAlgorithm, compactAlgorithm], // 单个算法或数组
    components: {
      Button: {
        fontWeight: 600,
        paddingInline: 20,
      },
      Input: {
        paddingInline: 14,
      },
    },
    inherit: true, // 默认 true，继承父级 ConfigProvider 主题
  }}
>
  <Button type="primary">主要按钮</Button>
</ConfigProvider>
```

### ConfigProviderProps

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prefixCls` | `string` | `'ant'` | 组件类名前缀；影响所有 class 与样式选择器 |
| `theme` | `ThemeConfig` | `{}` | 主题配置，见下表 |
| `locale` | `Locale` | `en_US` | 语言包，见 [i18n.md](./i18n.md) |
| `componentSize` | `'small' \| 'middle' \| 'large'` | `undefined` | 组件默认尺寸（Button/Input 等消费） |
| `direction` | `'ltr' \| 'rtl'` | `'ltr'` | 布局方向；Button 会附加 `-rtl` 类 |
| `getPopupContainer` | `(triggerNode?: HTMLElement) => HTMLElement` | 父元素或 `document.body` | 浮层挂载容器，后续浮层组件使用 |
| `children` | `JSX.Element` | — | 子节点 |

### ThemeConfig

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `token` | `Partial<SeedToken> & Record<string, any>` | 覆盖 seed token，也允许直接写 alias token（如 `colorBgContainer`） |
| `algorithm` | `Algorithm \| Algorithm[]` | 默认 `defaultAlgorithm`；可传 `darkAlgorithm`、`compactAlgorithm` 或组合数组 |
| `components` | `Record<string, Record<string, any>>` | 组件级 token 覆盖，key 为 antd 组件名（如 `Button`、`Input`） |
| `inherit` | `boolean` | 默认 `true`，合并父级 `token`/`algorithm`/`components`；`false` 时从默认值重新开始 |

> 组件的 `components.Xxx` 目前参与 token 派生与样式函数计算（如 `Button` 的 `fontWeight`、`paddingInline`，`Input` 的 `paddingInline`），未显式取用的字段不会报错。
> antd v6 的 `theme.cssVar` 与 `ThemeConfig.token` 合并模式（`override`/`merge`）尚未实现，当前采用深度合并 token 对象；字段直接覆盖。

## 内置算法

```ts
import {
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  getDesignToken,
  theme,
} from 'antd-solid';

const base = getDesignToken(); // 默认亮色
const dark = getDesignToken({ algorithm: darkAlgorithm });
const compact = getDesignToken({ algorithm: compactAlgorithm });
const darkCompact = getDesignToken({ algorithm: [darkAlgorithm, compactAlgorithm] });

// theme 对象同样暴露这些算法、seedToken、defaultPresetColors、getDesignToken、useToken
theme.darkAlgorithm;
```

| 算法 | 说明 | 关键变化示例 |
| --- | --- | --- |
| `defaultAlgorithm` | 亮色默认算法 | `colorBgContainer: '#ffffff'`，`colorBgLayout: '#f5f5f5'`，`controlHeight: 32` |
| `darkAlgorithm` | 暗色算法 | `colorBgContainer: '#141414'`，`colorBgLayout: '#000000'`，文字/边框色自动反转 |
| `compactAlgorithm` | 紧凑算法 | 缩小 `controlHeight`、`fontSize`、padding/margin 系列数值 |

算法可组合，按数组顺序依次应用；传入自定义函数 `(seedToken, mapToken) => mapToken` 也可以（类型为 `Algorithm`）。

### 常用 Seed Token

| Token | 默认值 | 说明 |
| --- | --- | --- |
| `colorPrimary` | `#1677ff` | 品牌主色 |
| `colorSuccess` / `colorWarning` / `colorError` / `colorInfo` | 对应 antd 默认色 | 语义色 |
| `colorLink` | `''`（回退到 `colorPrimary`） | 链接色 |
| `colorTextBase` / `colorBgBase` | 由 antd 默认派生 | 文本与背景基准色 |
| `fontFamily` / `fontFamilyCode` | antd v6 默认字体栈 | 字体 |
| `fontSize` | `14` | 基础字号（px） |
| `lineWidth` | `1` | 边框宽度 |
| `borderRadius` | `6` | 基础圆角 |
| `controlHeight` | `32` | 控件高度 |
| `sizeUnit` / `sizeStep` | antd v6 默认 | 间距阶梯生成参数 |
| `motion` | `true` | 是否启用动效 |
| `wireframe` | `false` | 线框风格开关 |

完整类型见 `packages/components/src/theme/seed.ts` 的 `SeedToken` 与 `interface.ts` 的 `AliasToken`。

### 预设色板

`defaultPresetColors` / `PresetColors` 提供 13 个预设色：`blue`、`purple`、`cyan`、`green`、`magenta`、`pink`、`red`、`orange`、`yellow`、`volcano`、`geekblue`、`gold`、`lime`。Button 的 `color` 属性可直接使用这些名字（如 `color="purple"`）。

## 在组件中读取主题

```tsx
import { createMemo } from 'solid-js';
import { useToken, useConfig } from 'antd-solid';

function Panel() {
  const token = useToken(); // () => AliasToken
  const config = useConfig(); // 响应式配置对象（getter）

  const bg = createMemo(() => token().colorBgContainer);

  return (
    <div
      style={{
        background: bg(),
        color: token().colorText,
        border: `1px solid ${token().colorBorderSecondary}`,
        padding: `${token().padding}px`,
        prefix: config.prefixCls,
      }}
    />
  );
}
```

- `useToken()` 返回访问器 `() => AliasToken`，读取需调用 `token()`。
- `useConfig()` 返回带响应式 getter 的配置对象：`prefixCls`、`direction`、`componentSize`、`locale`、`token`、`themeConfig`、`getPrefixCls`、`getPopupContainer`。
- `useConfig()` 在组件顶层可直接使用（内部是响应式 getter），但不要在组件函数体顶层把 `config.token` 读成常量再缓存，应该像上面那样在 JSX/memo 中读取或使用 `useToken()`。

在非组件纯函数中计算 token：

```ts
import { getDesignToken } from 'antd-solid';

const token = getDesignToken({ token: { colorPrimary: '#722ed1' }, algorithm: darkAlgorithm });
```

## 运行时切换主题

主题完全响应式：只需用信号改变传给 `ConfigProvider` 的 `theme` 对象，组件会以新的 token 重新生成 hashId/CSS。

```tsx
import { createSignal, Show } from 'solid-js';
import { Button, ConfigProvider, darkAlgorithm, defaultAlgorithm, useToken } from 'antd-solid';

function Demo() {
  const [dark, setDark] = createSignal(false);

  return (
    <ConfigProvider theme={{ algorithm: dark() ? darkAlgorithm : defaultAlgorithm }}>
      <ThemedButton dark={dark()} onToggle={() => setDark(!dark())} />
    </ConfigProvider>
  );
}

function ThemedButton(props: { dark: boolean; onToggle: () => void }) {
  const token = useToken();
  return (
    <button
      style={{
        background: token().colorBgContainer,
        color: token().colorText,
        border: `1px solid ${token().colorBorder}`,
      }}
      onClick={props.onToggle}
    >
      {props.dark ? '切换亮色' : '切换暗色'}
    </button>
  );
}
```

要点：

- 不要 `import` 一次 token 常量；始终通过 `useToken` / `useConfig` 读取。
- 主题切换后同一组件的 `hashId`（`css-xxxxxx` 类名）会变化，旧样式仍留在缓存中以支持嵌套主题并存；`extractStyle(cache)` 只提取当前请求已注册的样式。
- 深层嵌套 `ConfigProvider` 默认继承父主题并合并 `token`/`components`；设置 `theme={{ inherit: false }}` 可完全重置。
- 页面上同时出现亮/暗两个区域时，给各自子树包不同 `ConfigProvider` 即可；每个组件同时应用自己的 hash 作用域（`:where(.css-xxx).ant-btn`），互不覆盖。

## 组件级 Token

各组件样式函数暴露 `prepareComponentToken`（例如 Button 的 `prepareButtonToken`），支持通过 `theme.components` 覆盖：

| 组件 | 可用组件 token 示例 |
| --- | --- |
| Button | `fontWeight`、`iconGap`、`defaultShadow`、`primaryShadow`、`dangerShadow`、`paddingInline`、`paddingInlineLG`、`paddingInlineSM`、`paddingBlock`、`paddingBlockLG`、`paddingBlockSM`、`contentFontSize`、`contentFontSizeLG`、`contentFontSizeSM`、`contentLineHeight` |
| Input | 使用 alias token（`paddingInline`、`controlHeight`、`colorBgContainer` 等）；组件覆盖可直接传同名 token 字段 |
| Typography | 使用 alias token（`fontSize`、`lineHeight`、`colorText`、`contentFontSize` 等） |
| Space / Flex | 间距来自 `marginXS` / `margin` / `marginLG` |
| Divider | `margin`、`marginSM`、`marginLG`、`padding`、`colorSplit` |
| Layout | `colorBgLayout`、`colorBgContainer`、`colorText`、`colorBorderSecondary`、`paddingLG`、`paddingXL`、`fontSize`、`lineHeight`、`motionDurationMid` |
| App | 根容器使用 `colorText`、`fontSize`、`lineHeight`、`fontFamily` |

### Button 的 CSS 变量

Button 样式按 antd v6 的 variant 体系输出 CSS 变量，例如 `--ant-btn-color-base`、`--ant-btn-color-hover`、`--ant-btn-color-active` 等；可通过 `variant` + `color` 组合自定义按钮风格：

```tsx
<Button variant="filled" color="purple">Purple Filled</Button>
<Button variant="outlined" color="danger">Danger Outlined</Button>
<Button variant="text" color="blue">Blue Text</Button>
```

## 样式生成的实现要点

- 样式函数在 `createMemo` 中同步计算并注册（SSR 不依赖 effect），因此服务端首屏可立即通过 `extractStyle` 提取。
- 选择器统一以 `:where(.css-hash)` 包裹，降低优先级，便于业务用普通 class 覆盖。
- 样式按 `(key, hashId)` 缓存在 `Cache` 中，同 hash 只注册一次；SSR 每请求单独 `createCache()`。
- 详细 API 见 [cssinjs.md](./cssinjs.md) 与 [ssr.md](./ssr.md)。
