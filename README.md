# antd-solid

基于 **Solid v2** 与 **antd v6** 设计体系的组件库。内置 CSS-in-JS、主题/暗色/紧凑算法、按需引入与 tree-shaking、国际化与 SSR（样式提取 + hydration）。

- 运行时：`solid-js@2.0.6`、`@solidjs/web@2.0.5`
- 工具链：Vite 8 + `@solidjs/vite-plugin@3` + TypeScript 7 + Vitest 5
- 基准：`antd@6.7.5` 的 token 与样式体系（不依赖 React）
- 当前阶段：M0 / M2 基础设施、基础与布局组件、数据展示组件，以及反馈组件（Alert、Progress、Result、Skeleton、Spin、Watermark）；另有 Button、Input、Typography、Space、Flex、Divider、Grid、Layout、Splitter、Masonry、App、ConfigProvider、主题、locale、icons、cssinjs

## Agent

**opencode+openidea+deepseek-v4.1-flash**

注意：本项目下所有代码均由Agent主导，极少有人工修改，也不推荐人工修改。

## 快速开始

```tsx
import { createSignal } from 'solid-js';
import {
  Button,
  ConfigProvider,
  Input,
  Space,
  Typography,
  darkAlgorithm,
  defaultAlgorithm,
} from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';

export default function App() {
  const [dark, setDark] = createSignal(false);
  const [name, setName] = createSignal('');

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#1677ff', borderRadius: 8 },
      }}
    >
      <Space direction="vertical" size="middle">
        <Typography.Title level={3}>antd-solid</Typography.Title>
        <Input
          value={name()}
          onChange={(value) => setName(value)}
          allowClear
          placeholder="请输入名称"
        />
        <Button type="primary" onClick={() => setDark(!dark())}>
          {dark() ? '切换亮色' : '切换暗色'}
        </Button>
      </Space>
    </ConfigProvider>
  );
}
```

```tsx
// 客户端挂载
import { render } from '@solidjs/web';
import App from './App';

render(() => <App />, document.getElementById('root')!);
```

## 仓库结构

```
packages/
  cssinjs/      @antd-solid/cssinjs     Solid 2 适配的 CSS-in-JS 内核
  foundation/   @antd-solid/foundation  无头交互与受控状态工具
  icons/        @antd-solid/icons       基于 @ant-design/icons-svg 的 Solid 图标
  components/   antd-solid              组件、主题、locale 与样式
playground/     本地开发与主题/语言切换演示（Vite 8）
examples/
  vite-basic/   Vite 消费构建产物示例
  ssr-node/     纯 Node SSR：renderToString + extractStyle + hydrate
tests/          SSR 测试
docs/           使用文档与组件 API 文档
docs/site/       Solid 2 文档站（Vite 8 + 实时组件示例 + 主题/语言切换）
scripts/        体积报告等维护脚本
```

## 常用命令

```bash
pnpm install
pnpm build            # 构建所有包（浏览器 dist + SSR dist-ssr + 类型）
pnpm typecheck        # 所有包 TypeScript 检查
pnpm test             # 客户端测试 + SSR 测试
pnpm test:hydration   # SSR 示例构建产物的 hydration 冒烟（需先构建 examples/ssr-node）
pnpm dev              # 启动 playground（http://localhost:5173）
pnpm docs:dev         # 启动 Solid 2 文档站（http://localhost:5174）
pnpm docs:build       # 构建文档站静态产物（docs/site/dist）
pnpm ssr:demo         # 构建并启动 SSR 示例（默认 http://localhost:3456）
pnpm size             # 输出各子路径入口的 gzip 体积
```

## 文档

- [快速上手](./docs/getting-started.md)
- [主题与 Token](./docs/theme.md)
- [国际化](./docs/i18n.md)
- [CSS-in-JS 内核](./docs/cssinjs.md)
- [SSR 与服务端渲染](./docs/ssr.md)
- [兼容性与已知差异](./docs/compatibility.md)
- [从 antd / React 迁移](./docs/migration.md)
- 组件文档：
  - [Button](./docs/components/button.md)
  - [Input](./docs/components/input.md)
  - [Typography](./docs/components/typography.md)
  - [Space](./docs/components/space.md)
  - [Flex](./docs/components/flex.md)
  - [Divider](./docs/components/divider.md)
  - [Grid](./docs/components/grid.md)
  - [Layout](./docs/components/layout.md)
  - [Splitter](./docs/components/splitter.md)
  - [Masonry](./docs/components/masonry.md)
  - [Avatar](./docs/components/avatar.md)
  - [Badge](./docs/components/badge.md)
  - [Card](./docs/components/card.md)
  - [Carousel](./docs/components/carousel.md)
  - [Collapse](./docs/components/collapse.md)
  - [Descriptions](./docs/components/descriptions.md)
  - [Empty](./docs/components/empty.md)
  - [Image](./docs/components/image.md)
  - [Tag](./docs/components/tag.md)
  - [Alert](./docs/components/alert.md)
  - [Progress](./docs/components/progress.md)
  - [Result](./docs/components/result.md)
  - [Skeleton](./docs/components/skeleton.md)
  - [Spin](./docs/components/spin.md)
  - [Watermark](./docs/components/watermark.md)
  - [App](./docs/components/app.md)
  - [ConfigProvider](./docs/components/config-provider.md)
- 设计与进度：[PLAN.md](./PLAN.md)

## 设计原则

- **Solid**：使用 Solid v2 的细粒度响应式、`createMemo` 同步样式注册、`merge`/`omit`、函数 ref、`<Ctx value>` 等原生形态；不提供 React 兼容层。
- **按需引入**：根入口可 tree-shake，同时提供 `antd-solid/button`、`antd-solid/locale/zh_CN`、`antd-solid/reset.css` 等子路径导出。
- **双端构建**：每个包含 JSX 的包同时产出 `dist/`（DOM）与 `dist-ssr/`（SSR），通过 `browser`/`node` 条件导出自动选择。
- **无顶层副作用**：组件入口仅做导出；CSS 在组件渲染时通过 `useStyleRegister` 按需注册。
- **请求隔离**：SSR 使用每请求独立的 `createCache()` + `StyleProvider`，`extractStyle(cache)` 提取样式。

## License

MIT。移植的 antd / `@ant-design/cssinjs` 风格与 token 实现保留其 MIT 版权归属，详见各文件头与上游仓库。
