# CSS-in-JS 内核（@antd-solid/cssinjs）

`@antd-solid/cssinjs` 是为 Solid 2 重写的轻量 CSS-in-JS 内核，接口设计参考 `@ant-design/cssinjs`，但**不依赖 React**，样式注册使用 `createMemo` 以同时支持浏览器与 SSR。主包 `antd-solid` 也重新导出了常用 API。

## 导出

```ts
import {
  createCache,
  getDefaultCache,
  StyleProvider,
  useStyleContext,
  useStyleRegister,
  registerStyle,
  serializeStyle,
  toKebabCase,
  formatValue,
  extractStyle,
  hashString,
  unit,
} from '@antd-solid/cssinjs';
```

| API | 作用 |
| --- | --- |
| `createCache()` | 创建一个独立样式缓存 `{ id, styles: Map, elements: Map }` |
| `getDefaultCache()` | 获取默认全局缓存 |
| `StyleProvider` | 通过 Context 注入 `cache`、`container`、`nonce` |
| `useStyleContext()` | 读取当前样式上下文（访问器） |
| `useStyleRegister(info, styleFn)` | 响应式注册样式，返回 `Accessor<string>` 即 hashId（组件根 class） |
| `registerStyle(options)` | 命令式写入缓存并在浏览器注入 `<style>` |
| `serializeStyle(cssObject, hashId)` | 将 CSS 对象序列化为带 hash 作用域的 CSS 文本 |
| `extractStyle(cache, plain?)` | 提取缓存中的全部 CSS（`<style>` 标签串或纯 CSS 文本） |
| `hashString(str)` | 稳定哈希（用于生成 `css-xxxx`） |
| `unit(value)` / `formatValue(key, value)` | 数值转 px / 属性值格式化（无单位属性表） |
| `toKebabCase(str)` | camelCase 转 kebab-case |

## 基本用法

```tsx
import { createSignal } from 'solid-js';
import {
  StyleProvider,
  createCache,
  useStyleRegister,
  type CSSObject,
} from '@antd-solid/cssinjs';

function Badge(props: { color?: string }) {
  const hashId = useStyleRegister(
    () => ({ key: 'Badge', hashId: `Badge-${props.color ?? 'default'}` }),
    (): CSSObject => ({
      '.my-badge': {
        display: 'inline-flex',
        alignItems: 'center',
        paddingInline: 8,
        lineHeight: 1.5,
        color: props.color ?? '#1677ff',
        '&:hover': { opacity: 0.8 },
        '@media (min-width: 768px)': { paddingInline: 12 },
      },
    }),
  );

  return <span class={[hashId(), 'my-badge']}>Badge</span>;
}

const cache = createCache();

<StyleProvider cache={cache}>
  <Badge />
</StyleProvider>;
```

要点：

- `info` 是返回 `{ key, hashId }` 的函数（通常直接依赖 props/token），`styleFn` 是生成 `CSSObject` 的函数；`useStyleRegister` 内部用 `createMemo` 同步计算并注册。
- 第二个返回值参数中的 hashId 会作为类名放到组件根元素上；样式选择器会自动加上 `:where(.hashId)` 作用域。
- `styleFn` 内可以直接写 camelCase 属性、数值 px（如 `paddingInline: 8`）、嵌套 `&:hover`、子选择器与 `@media` 等 at-rule。
- hashId 变化时会注册新样式；旧样式保留在缓存中（主题切换时嵌套主题可共存）。

## 支持范围

- 嵌套选择器：`&` 替换（`&:hover`、`&.active`、`& + &` 等）、后代/子选择器字符串 key。
- At-rule：`@media`、`@supports`、`@container` 等可嵌套，内部继续递归序列化。
- 数值处理：常见长度属性自动追加 `px`；`lineHeight`、`opacity`、`zIndex`、`fontWeight`、`flex` 等无单位属性保持数值；`0` 不追加单位。也可用 `unit()` / `formatValue()` 手动控制。
- 嵌套对象数组：值可以是由多个嵌套块组成的数组（如 `[{ ... }, { ... }]`），按顺序展开；暂不支持为同一属性提供多段 fallback 字符串数组。
- 顶层 `@keyframes` 与普通 at-rule 可按原样输出（不做 keyframes 名称哈希）。
- `:where(.hash)` 降低优先级，业务样式更容易覆盖。
- 浏览器注入的 `<style>` 带 `data-css-hash="key:hashId"`、`data-token-hash="hashId"`、`data-rc-order="prepend"` 属性；hydration 时若 DOM 中已存在相同 `data-css-hash` 的标签会复用而不是重复插入。
- `StyleProvider` 的 `container` 支持 `Element` 或 `() => Element`（SSR 不访问 DOM）；`nonce` 会写入 `<style nonce>`。

## 与 @ant-design/cssinjs 的差异 / 未实现

当前内核聚焦组件库实际需要的同步注册、作用域、缓存与 SSR 提取：

- 未实现 `cssVar`（CSS 变量模式）、`useCacheToken` 完整缓存层、`Keyframes` 注册器、`hashPriority` 配置、`legacy` 兼容模式、style 分组（`layer`）等上游高级能力。
- `serializeStyle` 使用 stylis 处理前缀与嵌套，但 `@keyframes` 名称哈希等上游特性尚未提供；需要动画时可在组件样式中使用已有 keyframes 或后续补齐。
- 无动态主题切换的 CSS 变量方案；主题切换通过 hashId 变化生成新样式实现。
- 样式缓存随 `Cache` 实例隔离；默认缓存全局复用，SSR 必须显式创建并传入 `StyleProvider`。

## 调试

- 在浏览器中按 `data-css-hash` 查找对应组件的样式标签。
- `extractStyle(cache, true)` 返回纯 CSS 文本，适合写入独立 CSS 文件或测试断言。
- 测试中可使用 `createCache()` 断言样式隔离：`expect(extractStyle(cacheA, true)).toContain(...)`。
