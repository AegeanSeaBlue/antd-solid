# 快速上手

## 环境要求

- Node.js `>= 22.12.0`（Solid 2 的 engines 要求）
- pnpm `12.x`（仓库声明 `packageManager: pnpm@12.31.0`）
- 使用 Vite 8 + `@solidjs/vite-plugin@3`（或其它能调用 `@solidjs/compiler` 的 Solid 2 构建链）
- TypeScript 7（`moduleResolution: "Bundler"`，`jsx: "preserve"`，`jsxImportSource: "@solidjs/web"`）

`tsconfig` 关键配置：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "preserve",
    "jsxImportSource": "@solidjs/web",
    "strict": true,
    "verbatimModuleSyntax": true
  }
}
```

## 安装与消费方式

本仓库是 pnpm monorepo，当前阶段直接从 workspace 消费：

```bash
pnpm install
pnpm build
```

在应用（如 `examples/vite-basic`、`playground`）中声明依赖：

```json
{
  "dependencies": {
    "solid-js": "2.0.6",
    "@solidjs/web": "2.0.5",
    "antd-solid": "workspace:*"
  },
  "devDependencies": {
    "@solidjs/vite-plugin": "3.0.1",
    "vite": "8.4.6"
  }
}
```

Vite 配置只需要 Solid 插件：

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig({
  plugins: [solid()],
});
```

> 浏览器与 SSR 会自动选择不同产物：`antd-solid` 的 `exports` 同时提供 `browser`（`dist/`，DOM 编译）与 `node`（`dist-ssr/`，SSR 编译）条件。消费方不需要手动切换 import 路径。若使用 `build.ssr` 手工构建，请在应用侧使用 `solid({ ssr: true })` 使应用源码以 hydratable/SSR 方式编译。

## 最小示例

```tsx
import { createSignal, Show } from 'solid-js';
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
  const [text, setText] = createSignal('');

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
          value={text()}
          onChange={(value) => setText(value)}
          allowClear
          placeholder="输入内容"
        />
        <Button type="primary" onClick={() => setDark(!dark())}>
          {dark() ? '切换亮色' : '切换暗色'}
        </Button>
        <Show when={text()}>
          <Typography.Text type="success">你输入了：{text()}</Typography.Text>
        </Show>
      </Space>
    </ConfigProvider>
  );
}
```

挂载到 DOM：

```tsx
import { render } from '@solidjs/web';
import App from './App';

render(() => <App />, document.getElementById('root')!);
```

## 可选全局样式

组件样式全部由 CSS-in-JS 在运行时生成，无需引入组件样式文件。如需基础盒模型与字体基线，可选择引入 `reset.css`：

```ts
import 'antd-solid/reset.css';
```

`reset.css` 只包含轻量 reset（`box-sizing`、`margin`、body 字体与背景），不包含组件样式。

## 按需引入与 tree-shaking

支持两种方式，可混用：

```ts
// 1. 根入口命名导入（依赖 tree-shaking；库内无顶层副作用）
import { Button, Input } from 'antd-solid';

// 2. 子路径导入（最稳妥，单入口只带该组件及其样式依赖）
import Button from 'antd-solid/button';
import Input, { TextArea } from 'antd-solid/input';
import zhCN from 'antd-solid/locale/zh_CN';
import { ConfigProvider } from 'antd-solid/config-provider';
import Grid, { Row, Col } from 'antd-solid/grid';
import Splitter from 'antd-solid/splitter';
import Masonry from 'antd-solid/masonry';
import Avatar from 'antd-solid/avatar';
import Badge from 'antd-solid/badge';
import Card from 'antd-solid/card';
import Carousel from 'antd-solid/carousel';
import Collapse from 'antd-solid/collapse';
import Descriptions from 'antd-solid/descriptions';
import Empty from 'antd-solid/empty';
import Image from 'antd-solid/image';
import Tag from 'antd-solid/tag';
import Alert from 'antd-solid/alert';
import Progress from 'antd-solid/progress';
import Result from 'antd-solid/result';
import Skeleton from 'antd-solid/skeleton';
import Spin from 'antd-solid/spin';
import Watermark from 'antd-solid/watermark';
import { darkAlgorithm } from 'antd-solid/theme';
```

可用子路径：

| 子路径 | 导出 |
| --- | --- |
| `antd-solid` | 全部组件、主题、locale、类型 |
| `antd-solid/button` | `Button` 及类型、样式 |
| `antd-solid/input` | `Input`、`TextArea` |
| `antd-solid/typography` | `Typography`、`Title`、`Text`、`Paragraph`、`Link` |
| `antd-solid/space` | `Space` |
| `antd-solid/flex` | `Flex` |
| `antd-solid/divider` | `Divider` |
| `antd-solid/layout` | `Layout`、`Header`、`Content`、`Footer`、`Sider` |
| `antd-solid/grid` | `Grid`、`Row`、`Col`、`useBreakpoint`（及 `useGutter` 等工具） |
| `antd-solid/splitter` | `Splitter`、`Splitter.Panel`/`Panel`、样式与类型 |
| `antd-solid/masonry` | `Masonry`、样式与类型 |
| `antd-solid/avatar` | `Avatar`、`Avatar.Group`、样式与类型 |
| `antd-solid/badge` | `Badge`、`Badge.Ribbon`、样式与类型 |
| `antd-solid/card` | `Card`、`Card.Grid`、`Card.Meta`、样式与类型 |
| `antd-solid/carousel` | `Carousel`、`CarouselRef`、样式与类型 |
| `antd-solid/collapse` | `Collapse`、`Collapse.Panel`、样式与类型 |
| `antd-solid/descriptions` | `Descriptions`、`Descriptions.Item`/`Description`、样式与类型 |
| `antd-solid/empty` | `Empty`、默认/简洁占位图、样式与类型 |
| `antd-solid/image` | `Image`、`Image.PreviewGroup`、`PreviewGroup`、样式与类型 |
| `antd-solid/tag` | `Tag`、`Tag.CheckableTag`、`Tag.CheckableTagGroup`、样式与类型 |
| `antd-solid/alert` | `Alert`、`Alert.ErrorBoundary`、样式与类型 |
| `antd-solid/progress` | `Progress`、样式与类型 |
| `antd-solid/result` | `Result`、`PRESENTED_IMAGE_403/404/500`、样式与类型 |
| `antd-solid/skeleton` | `Skeleton`、`Skeleton.Button`/`Avatar`/`Input`/`Image`/`Node`、样式与类型 |
| `antd-solid/spin` | `Spin`、`Spin.setDefaultIndicator`、样式与类型 |
| `antd-solid/watermark` | `Watermark`、`WatermarkContext`、`usePanelRef`、样式与类型 |
| `antd-solid/app` | `App`、`AppContext`、`useApp` |
| `antd-solid/config-provider` | `ConfigProvider`（及 theme/context 工具） |
| `antd-solid/theme` | 主题算法、token 工具与类型 |
| `antd-solid/locale` | `zhCN`、`enUS`、`useLocale` |
| `antd-solid/locale/zh_CN` | 中文语言包 |
| `antd-solid/locale/en_US` | 英文语言包 |
| `antd-solid/reset.css` | 可选全局 reset |

注意：

- 样式按需生成：`Button` 被 tree-shake 掉时，其样式函数和注册逻辑也会一起被移除。
- 每个组件独立子路径导出，适合构建工具无法可靠分析大根入口的场景。
- 库包 `sideEffects` 只保留 CSS：`["**/*.css"]`。

## 组件一览（当前已实现）

- 基础：`Button`、`Typography`
- 布局：`Space`、`Flex`、`Divider`、`Grid`（`Row`/`Col`/`useBreakpoint`）、`Layout`（含 `Header`/`Content`/`Footer`/`Sider`）、`Splitter`（含 `Splitter.Panel`）、`Masonry`
- 数据展示：`Avatar`（含 `Avatar.Group`）、`Badge`（含 `Badge.Ribbon`）、`Card`（含 `Card.Grid`/`Card.Meta`）、`Carousel`、`Collapse`（含 `Collapse.Panel`）、`Descriptions`（含 `Descriptions.Item`/`Description`）、`Empty`、`Image`（含 `Image.PreviewGroup`）、`Tag`（含 `Tag.CheckableTag`/`Tag.CheckableTagGroup`）
- 反馈：`Alert`（含 `Alert.ErrorBoundary`）、`Progress`、`Result`、`Skeleton`（含 `Skeleton.Button`/`Avatar`/`Input`/`Image`/`Node`）、`Spin`（含 `Spin.setDefaultIndicator`）、`Watermark`（含 `WatermarkContext`/`usePanelRef`）
- 输入：`Input`、`TextArea`
- 应用与配置：`App`、`ConfigProvider`
- 主题：`theme`、`darkAlgorithm`、`defaultAlgorithm`、`compactAlgorithm`、`useToken`、`useConfig`、`getDesignToken`
- 国际化：`zhCN`、`enUS`、`useLocale`
- 图标：`@antd-solid/icons`（`LoadingOutlined`、`SearchOutlined`、`CloseOutlined` 等 24 个常用图标）
- CSS-in-JS：`@antd-solid/cssinjs`
- Provider 说明：`ConfigProvider` 负责主题、locale、尺寸、方向与 `getPopupContainer`；`StyleProvider`（来自 `@antd-solid/cssinjs`）负责样式缓存，SSR 时按请求注入。

## 本地开发与验证

```bash
pnpm dev              # playground: http://localhost:5173
pnpm docs:dev         # 文档站: http://localhost:5174
pnpm build            # 构建 packages/*（dist、dist-ssr、dist/types）
pnpm typecheck        # 全仓 TypeScript 检查
pnpm test             # 客户端测试 + SSR 测试
pnpm test:client      # 仅客户端（Vitest + jsdom）
pnpm test:ssr         # 仅 Node SSR（renderToString + extractStyle）
pnpm test:hydration   # 构建并验证 SSR 示例的客户端 hydration（需先构建 examples/ssr-node）
pnpm size             # 各子路径入口体积报告
```

示例：

```bash
pnpm --filter @antd-solid/example-vite-basic build   # 消费已构建包的 Vite 示例
pnpm ssr:demo                                        # 纯 Node SSR 示例：http://localhost:3456
```

## 下一步

- 定制主题与暗色/紧凑风格：[theme.md](./theme.md)
- 切换语言：[i18n.md](./i18n.md)
- SSR 样式提取与 hydration：[ssr.md](./ssr.md)
- 与 antd/React 写法差异：[migration.md](./migration.md)
- 兼容性边界：[compatibility.md](./compatibility.md)
