# 服务端渲染（SSR）与 Hydration

antd-solid 对 Solid 2 的 SSR 提供完整支持：服务端 `renderToString` / `renderToStream` 渲染组件并同步注册样式，使用每请求独立的 `Cache` 提取 CSS，通过 `generateHydrationScript()` 提供 hydration 数据，客户端 `hydrate` 后复用服务端样式标签、无重复注入。

核心原则：

1. **每请求创建独立 `createCache()`**，通过 `StyleProvider` 注入；不要把缓存/主题/locale 存在模块级变量。
2. **样式同步注册**：组件内部使用 `createMemo` 计算并注册样式，SSR 不依赖 `createEffect`。
3. **样式放 `<head>`**：`extractStyle(cache)` 输出 `<style data-rc-order="prepend" data-css-hash=...>`，插入 `<head>`。
4. **hydration 脚本**：`generateHydrationScript()` 生成的 `<script>` 必须输出到页面（通常在 `<head>`），否则客户端 `hydrate` 会找不到 `_$HY`。
5. **服务端/客户端配置一致**：`ConfigProvider` 的 `theme`、`locale`、`prefixCls` 与服务端相同；`StyleProvider` 的 `nonce` 也需一致（若使用 CSP）。

## 服务端入口

```tsx
// src/App.tsx
import { Button, ConfigProvider, Input, Space, zhCN } from 'antd-solid';

export default function App() {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#1677ff' } }}>
      <Space direction="vertical">
        <Button type="primary">SSR Button</Button>
        <Input allowClear placeholder="请输入" />
      </Space>
    </ConfigProvider>
  );
}
```

```tsx
// src/entry-server.tsx
import { generateHydrationScript, renderToString } from '@solidjs/web';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
import App from './App';

export function render() {
  // 每个请求独立 cache
  const cache = createCache();

  const html = renderToString(() => (
    <StyleProvider cache={cache}>
      <App />
    </StyleProvider>
  ));

  // <style> 标签串，放到 <head>
  const styles = extractStyle(cache);
  // 纯 CSS 文本：const css = extractStyle(cache, true);
  const hydration = generateHydrationScript();

  return { html, styles, hydration };
}
```

Node HTTP 服务示例：

```ts
import { createServer } from 'node:http';
import { render } from './dist/server/server.mjs';

createServer((req, res) => {
  const { html, styles, hydration } = render();
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>antd-solid SSR</title>
    ${styles}
    ${hydration}
  </head>
  <body>
    <div id="root">${html}</div>
    <script type="module" src="/assets/app.js"></script>
  </body>
</html>`);
}).listen(3456);
```

## 客户端入口

```tsx
// src/entry-client.tsx
import { hydrate } from '@solidjs/web';
import { StyleProvider } from '@antd-solid/cssinjs';
import App from './App';

hydrate(
  () => (
    <StyleProvider>
      <App />
    </StyleProvider>
  ),
  document.getElementById('root')!,
);
```

hydration 期间客户端组件会重新执行样式注册：`registerStyle` 发现 DOM 中已有 `style[data-css-hash="<key>:<hashId>"]` 时会直接复用，不会插入重复 `<style>`，也不会改变样式内容。无需客户端再调用 `extractStyle`。

## 构建与条件导出

每个包含 JSX 的包都产出两份 ESM 产物：

| 产物 | 编译模式 | 用途 |
| --- | --- | --- |
| `dist/` | `generate: 'dom'`, `hydratable: true` | 浏览器；`exports` 的 `browser` / `import` / `default` 条件 |
| `dist-ssr/` | `generate: 'ssr'`, `hydratable: true` | Node/SSR；`exports` 的 `node` 条件 |
| `dist/types/` | `tsc --emitDeclarationOnly` | 类型声明（`types` 条件） |

例如 `antd-solid` 的导出：

```json
{
  ".": {
    "types": "./dist/types/index.d.ts",
    "browser": "./dist/index.js",
    "node": "./dist-ssr/index.js",
    "import": "./dist/index.js",
    "default": "./dist/index.js"
  },
  "./button": {
    "types": "./dist/types/button/index.d.ts",
    "browser": "./dist/button/index.js",
    "node": "./dist-ssr/button/index.js",
    "import": "./dist/button/index.js",
    "default": "./dist/button/index.js"
  }
}
```

- 在普通浏览器构建 / Vite dev 中解析到 `browser` → `dist/`。
- 在 Vite SSR 构建与 Node 直接 import 时解析到 `node` → `dist-ssr/`。
- `solid-js`、`@solidjs/web` 被外部化，不打包多份运行时；Node 运行时同样通过其自身 `node` 条件拿到服务端实现。

应用端 Vite 配置（手工 SSR 构建，如 `examples/ssr-node/build.mjs`）需要为 SSR 转换开启 `solid({ ssr: true })`，使应用源码以 hydratable 客户端 + SSR 服务端编译：

```ts
import { build } from 'vite';
import solid from '@solidjs/vite-plugin';

// 客户端构建（hydratable DOM）
await build({
  plugins: [solid({ ssr: true })],
  build: { outDir: 'dist/client' },
});

// 服务端构建（SSR）
await build({
  plugins: [solid({ ssr: true })],
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist/server',
  },
});
```

完整可运行示例见 `examples/ssr-node`：

```bash
pnpm --filter @antd-solid/example-ssr-node build
pnpm ssr:demo
```

## 多请求隔离

每个请求新建 `cache`，不同请求的 `extractStyle(cache)` 互不影响：

```ts
const cacheA = createCache();
const htmlA = renderToString(() => (
  <StyleProvider cache={cacheA}>
    <ConfigProvider theme={{ token: { colorPrimary: '#111111' } }}>
      <Button type="primary">A</Button>
    </ConfigProvider>
  </StyleProvider>
));
const cssA = extractStyle(cacheA, true); // 只包含 #111111 主题相关样式
```

测试见 `tests/ssr.test.tsx`，覆盖：

- 同步样式提取与 `<style>` 标签属性；
- 不同请求 cache 隔离；
- 暗色主题 + 中文 locale + Layout/Sider/App 的 SSR 输出。

## 流式 SSR（renderToStream）

Solid 2 提供 `renderToStream`。当前 antd-solid 的样式注册是同步的（`createMemo`），因此在使用流式渲染时：

- 首屏同步渲染到的组件样式会立即进入 cache；
- 可用 `const html = await renderToStream(() => <App />)` 等待流结束并收集完整 HTML，然后调用 `extractStyle(cache)` 一次性输出全部样式（阻塞式/完整提取）；
- 按分块（chunk）提前内联部分样式、异步 `<Loading>` 边界的新样式按块插槽注入尚未实现；如对 TTFB 有严格要求，可先使用 `await renderToStream(...)` 的完整模式。

## 浏览器 API 与 Portal

- 组件渲染路径避免直接访问 `window`/`document`；必须访问时放在 `onSettled`、ref 或事件处理器中。
- `StyleProvider` / `useStyleRegister` 在 `isServer` 或 `typeof document === 'undefined'` 时只写 cache，不操作 DOM。
- 后续 Modal/Drawer/Tooltip 等 Portal 组件默认关闭时不渲染 Portal；默认打开的服务端行为会记录在兼容性文档中。
- `App` 的 `message`/`notification`/`modal` 当前返回安全占位句柄，在服务端调用不会抛错。

## 常见问题

**Q：客户端 hydrate 报 `Cannot read properties of undefined (reading 's')`？**
页面缺少 `generateHydrationScript()` 输出（或该脚本在客户端 bundle 之前未执行）。

**Q：服务端渲染报 `Client-only API called on the server side`？**
通常是把 `dist/`（DOM 产物）拿给 Node 使用了。检查运行时是否命中 `node` 导出条件；直接 `node` 执行时会自动选择 `dist-ssr/`，而手工复制文件或自定义 exports 时需保留 `node` 条件。

**Q：样式重复插入或闪烁？**
确保服务端和客户端使用相同的 `ConfigProvider`（theme/locale/prefixCls）并复用同一 cache 对应的 `data-css-hash`；客户端 `StyleProvider` 不传 cache 也可以正常复用已有标签（默认 cache 会记录已存在的 DOM 标签）。

**Q：首屏样式缺失？**
确认样式由 `createMemo`/渲染期同步注册，而不是在 `onSettled`/`createEffect` 中注册；并确认 `extractStyle(cache)` 在 `renderToString` 之后调用、且传入了同一个 cache。
