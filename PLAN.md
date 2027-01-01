# antd-solid 技术方案（Solid 2 / antd v6）

> 目标：基于 **Solid 2.0** 实现与 **antd v6** 样式、交互一致的 Solid 组件库。
> 本文档为重新修订后的整体技术方案，基准日期：2026-12-28，依赖版本以当天 npm 最新稳定版为准。
> 后续每次验证/升级后将回填本文档。

---

## 当前进度快照（2027-01-01）

- **已实现包**：`@antd-solid/cssinjs`、`@antd-solid/foundation`（`createControllable`）、`@antd-solid/icons`（24 图标）、`antd-solid`（组件/主题/locale）。
- **已实现组件**：`Button`、`Input`/`TextArea`、`Typography`、`Space`、`Flex`、`Divider`、`Grid`（`Row`/`Col`/`useBreakpoint`）、`Layout`/`Header`/`Content`/`Footer`/`Sider`、`Splitter`/`Splitter.Panel`、`Masonry`、`Avatar`/`Avatar.Group`、`Badge`/`Badge.Ribbon`、`Card`/`Card.Grid`/`Card.Meta`、`Carousel`、`Collapse`/`Collapse.Panel`、`Descriptions`/`Descriptions.Item`/`Description`、`Empty`、`Image`/`Image.PreviewGroup`、`Tag`/`Tag.CheckableTag`/`Tag.CheckableTagGroup`、`Alert`/`Alert.ErrorBoundary`、`Progress`、`Result`、`Skeleton`/`Skeleton.Button`/`Avatar`/`Input`/`Image`/`Node`、`Spin`（含 `setDefaultIndicator`）、`Watermark`（含 `WatermarkContext`/`usePanelRef`）、`App`（反馈句柄占位）、`ConfigProvider`。
- **主题与国际化**：antd v6 seed/map/alias token、default/dark/compact 算法、嵌套 `ConfigProvider`、运行时主题切换、`zh_CN`/`en_US`、动态 locale。
- **构建与导出**：每包双产物 `dist/`（DOM）+ `dist-ssr/`（SSR）与类型；32 个子路径 exports（含 `reset.css`）；`browser`/`node` 条件自动切换。
- **验证**：客户端测试 90 项 + SSR 测试 6 项全部通过；`pnpm typecheck` 全绿；`pnpm build` 全包通过；`playground`、`examples/vite-basic`、`examples/ssr-node` 构建通过；jsdom hydration 冒烟通过（`pnpm test:hydration`）；Button 样式与 Wave 波纹、Grid/Splitter/Masonry、9 个数据展示组件与 6 个反馈组件（Alert/Progress/Result/Skeleton/Spin/Watermark）已对照 antd v6.7.5 源码/实际 DOM 与 CSS 逐项核对；文档站覆盖 27 个组件的可交互示例与「反馈」分组。
- **文档**：`README.md`、`docs/README.md`、`docs/getting-started.md`、`docs/theme.md`、`docs/i18n.md`、`docs/cssinjs.md`、`docs/ssr.md`、`docs/compatibility.md`、`docs/migration.md` 与 27 篇组件文档；Solid 2 文档站 `docs/site`（`pnpm docs:dev`，http://localhost:5174）已上线，左侧导航包含「指南 / 组件 / 布局 / 数据展示 / 反馈 / 更多」分组（布局组含 `Divider`、`Flex`、`Grid`、`Layout`、`Masonry`、`Space`、`Splitter`，数据展示组含 `Avatar`、`Badge`、`Card`、`Carousel`、`Collapse`、`Descriptions`、`Empty`、`Image`、`Tag`，反馈组含 `Alert`、`Progress`、`Result`、`Skeleton`、`Spin`、`Watermark`），支持 Markdown 文档渲染、代码高亮与复制、27 个组件的可交互实时示例、主题/语言切换与右侧目录。
- **Solid 2 规范审计**：按 Solid 2 skills 全量审计组件库与文档站：组件顶层响应式读取改为 writable derived signal（`Button` 延迟 loading、`Typography` 编辑态）；事件处理器稳定绑定一次；effect / `onSettled` 统一返回 cleanup（loading / copy / motion 定时器）；`Divider` 等内联样式统一走 `mergeStyles`（修复 `Divider` 合并样式丢失用户 `style`）；JSX 动态 `class` 全部迁移为 Solid 原生数组/对象形式，文档站与 playground 同步修正。
- **下一步**：按用户要求暂缓 Modal/表单输入等组件与 Playwright 视觉回归；后续聚焦反馈浮层（真实 Message/Modal/Tooltip）、`@antd-solid/foundation` 交互层、cssVar、流式 SSR 样式分块与 CI。

---

## 1. 目标与边界

### 1.1 核心目标

- **样式一致**：复用 antd v6 的 design token 体系与组件 style 函数，视觉表现与 antd v6 一致。
- **交互一致**：受控/非受控、键盘操作、焦点管理、弹层定位与动效、表单校验时机等行为对齐 antd。
- **五项硬性要求**：
  1. CSS-in-JS：运行时按需生成样式，支持动态 token 与 SSR 提取。
  2. 主题配置与整体主题切换：seed/map/alias/component token、算法、暗色/紧凑、嵌套 ConfigProvider、运行时无刷新切换。
  3. 按需引入与 tree-shaking：ESM + 子路径导出 + 无顶层副作用。
  4. 国际化与多语言动态切换：ConfigProvider locale + dayjs，语言包按需加载。
  5. 服务端渲染：样式提取、hydration 无闪烁/无不匹配、多请求隔离。

### 1.2 重要原则：Solid-first，不做 React 搬运

- **不复刻 React API 与实现细节**：不提供 `React.forwardRef`、`React.memo`、`React.Children`、`React.cloneElement`、`ReactDOM.createRoot`、`ReactNode` 等 React 专有概念；antd 针对 React 的调度/渲染优化对 Solid 无意义，不照搬。
- **充分利用 Solid 2 的专有特性**：
  - 细粒度响应式、无虚拟 DOM、组件函数只执行一次（不是每次状态变化重渲染）。
  - Solid 2 的新原语：`createSignal`/`createMemo`/`createEffect(compute, apply)`/`createStore`（draft setter）/`createProjection`/`action`/`createOptimistic`、`<For>`/`<Show>`/`<Switch>`/`<Loading>`/`<Errored>`/`<Reveal>`、`onSettled`/`onFlush`、`children()` 等。
  - `@solidjs/web` 的 `render`/`hydrate`/`Portal`/`dynamic`、原生数组/对象形式 `class`、ref 指令与原生事件委托。
  - 用 Solid 响应式模型重构 antd 的 hooks 与 rc-* 行为，而不是模拟 React hooks/effect 生命周期。
- **API 语义保持 antd 友好，但形态 Solid 化**：保留 `value/defaultValue`、`open/defaultOpen`、`onChange`、`disabled` 等语义，去掉 React 特有的 API 形态（详见第 5 节）。
- **依赖尽量用最新版本**：使用最新稳定版工具链与依赖，但要求与 Solid 2 兼容；不引入任何 React 运行时依赖。

### 1.3 非目标 / 明确不做

- 不做「React 兼容层」或把 antd 包进 React root 运行。
- 不追求与 antd/React 的 API 形态 100% 相同（例如 `className`、children render prop 等 React 习惯会被替换为 Solid 写法）。
- 首期不做 antd 全量组件，按优先级分批交付（见第 12 节）。
- 不采用静态 CSS 编译作为主方案（CSS-in-JS 为硬性要求；仅可选全局 `reset.css`）。

### 1.4 待确认项

| 项 | 默认方案 | 待确认 |
| --- | --- | --- |
| 包名 | 主包 `antd-solid`，内部子包 `@antd-solid/*` | 是否需要 npm scope / 私有源 |
| antd 基准版本 | 锁定 `antd@6.7.5` | 是否持续跟 latest |
| Solid 基线 | `solid-js@2.0.6`、`@solidjs/web@2.0.5`，peer 范围 `^2.0.0` | 是否允许兼容 Solid 1.x（默认不允许，避免双实现） |
| API 风格 | Solid 原生风格（`class`/`style`、函数 ref、信号/访问器风格），不提供 React 兼容 prop | 是否需要临时 `className` 兼容别名（默认不提供） |
| 许可证 | MIT，搬运的 antd / cssinjs 代码保留版权声明与 `NOTICE` | 合规要求确认 |
| 浏览器支持 | 与 antd v6 一致（现代浏览器） | — |

---

## 2. 基准版本与依赖策略

### 2.1 已核实的当前最新版本（2026-12-28）

| 类别 | 包 | 版本 | 说明 |
| --- | --- | --- | --- |
| 响应式核心 | `solid-js` | `2.0.6` | **Solid 2**；engines `node >=22.12.0` |
| Web 渲染器 | `@solidjs/web` | `2.0.5` | `render`/`hydrate`/`Portal`/`dynamic`、JSX 类型与 `jsxImportSource` |
| 信号原语 | `@solidjs/signals` | `2.0.6` | 被 solid-js 依赖，通常不直接使用 |
| 编译器 | `@solidjs/compiler` | `2.0.5` | 原生 Oxc JSX 编译器 |
| Vite 插件 | `@solidjs/vite-plugin` | `3.0.1` | 支持 Vite 8/9；`vite-plugin-solid` 已迁移至此包 |
| 构建/测试 | `vite` | `8.4.6` | — |
| 构建/测试 | `vitest` | `5.1.2` | — |
| 语言 | `typescript` | `7.1.2` | — |
| 测试库 | `@solidjs/testing-library` | `1.0.0-rc.2`（next） | 稳定版 `0.8.10` 仅支持 Solid 1；使用 Solid 2 支持的 rc 版本并锁定 |
| 路由 | `@solidjs/router` | `2.0.1` | peer `solid-js ^2.0.0` |
| 元信息 | `@solidjs/meta` | `2.0.0` | peer `solid-js ^2.0.0` |
| 上游基准 | `antd` | `6.7.5` | 方案 / token / 样式 / 交互基准 |
| 样式内核参考 | `@ant-design/cssinjs` | `2.2.0` | **peer 依赖 React**，需移植内核（见第 4 节） |
| 图标定义 | `@ant-design/icons-svg` | `4.6.0` | 无框架依赖，直接复用 |
| 颜色工具 | `@ant-design/colors` / `@ant-design/fast-color` | `8.0.1` / `3.0.1` | 纯函数工具，检查无 React 依赖后复用 |
| 日期 | `dayjs` | `1.11.23` | 与 antd 一致 |
| 定位 | `@floating-ui/dom` | `1.8.1` | Trigger/Popup 定位候选方案 |

> 注意：
> - `@solidjs/start@2.2.6` 当前 peer 依赖仍写 `solid-js: ^1.9.15`，尚未声明 Solid 2 兼容；方案不把 SolidStart 作为首要依赖，先用 `@solidjs/web` 原生 SSR 验证，待 Start 发布 Solid 2 支持版本后再做适配示例。
> - 第三方 Solid 生态（如部分 `@solid-primitives/*`）可能仍只适配 Solid 1；引入前必须确认 Solid 2 兼容性，优先自研无头基础层，不盲目引依赖。
> - `@solidjs/testing-library@1.0.0-rc.2` 为候选版本（peer `>=2.0.0-0`），M0 验证其可用性；若不满足则自建轻量测试工具封装 `@solidjs/web` 的 `render`/`flush`。

### 2.2 依赖管理策略

- pnpm workspace + catalog 统一版本；Renovate/Dependabot 每周检查更新，升级前跑全量测试 + 视觉回归。
- 对外 `peerDependencies`：`solid-js: ^2.0.0`、`@solidjs/web: ^2.0.0`；内部子包之间用 `workspace:*` 并在发布时转为版本号。
- 包 `engines.node >= 22.12.0`（与 Solid 2 对齐）。
- **发布产物中禁止出现 `react`/`react-dom` 依赖**，CI 增加依赖扫描。
- 明确记录「Solid 2 与 1.x 差异」的内部编码规范，避免贡献者按 1.x 或 React 经验编码（见第 3 节）。

---

## 3. Solid 2 开发规范（内部必读）

Solid 2 与 Solid 1、React 差异很大，组件库编码必须遵守：

### 3.1 导入与编译

```ts
// Solid 2
import { createSignal, createMemo, createEffect, onSettled, merge, omit, children, createUniqueId, isServer } from 'solid-js';
import { render, hydrate, Portal, dynamic, renderToString, renderToStream } from '@solidjs/web';
```

- JSX 配置：`"jsxImportSource": "@solidjs/web"`（不再使用 `solid-js`）。
- 旧入口已移除：`solid-js/web`、`solid-js/store`、`solid-js/h` 等；store API 从 `solid-js` 导入。
- 工具链使用 Vite 8 + `@solidjs/vite-plugin@3`（原生 Oxc 编译器 `@solidjs/compiler`）。

### 3.2 必须遵守的 Solid 2 语义

1. **Props 是值，不是访问器；不要解构 props**
   - 调用方传值：`<Comp value={count()} />`，不要传 `value={count}`。
   - 组件内通过 `props.value` 读取以保持响应性；需要转发 getter 时显式命名 `getValue={() => ...}`。
   - 需要提取时使用 `merge` / `omit`（替代 1.x 的 `mergeProps` / `splitProps`）。
2. **`createEffect` 只有两参数形式**：`createEffect(() => props.id(), (id) => { ... })`，apply 不追踪、可返回 cleanup。
3. **写后读有延迟**：`setX(v)` 后同一同步栈读取 `x()` 仍是旧值，直到微任务 flush；需要立即生效用 `flush()`。测试断言前需 `flush()`。
4. **禁止在 owned scope 内写状态**：memo/effect compute/组件体里不能写 signal/store（dev 抛错），写操作放在事件处理器、`onSettled`、`onFlush` 或 `action` 中；必要时局部使用 `{ ownedWrite: true }` 的内部状态。
5. **组件体内不要顶层读取响应式值**：会产生 `STRICT_READ_UNTRACKED` 警告；读取放到 JSX、memo、effect compute，或把访问器传给 hook（`useXxx(() => props.id())`）。
6. **Store 写入是 draft-first**：`setStore(s => { s.user.name = 'B' })`；没有 `produce`/`createMutable`；keyed 对账使用 `createProjection`。
7. **生命周期**：组件级 setup/teardown 用 `onSettled(() => { setup(); return cleanup; })`（替代 `onMount`/`onCleanup` 组合）；`onCleanup` 仅用于响应式计算内部清理。
8. **Context**：`createContext` 默认无值（未提供会抛错）或显式默认值；Provider 就是 Context 本身：`<ThemeContext value={...}>`，不再有 `.Provider`。
9. **控制流**：
   - `<For each={items()}>{item => ...}</For>`（默认按引用 keyed，item 为原始值、index 为访问器）；`keyed={false}` 时 item 是访问器、index 是数字（替代 `<Index>`）。
   - `<Show>`/`<Match>` 函数子节点在非 keyed 时收到访问器。
   - 控制流回调体是 owner，不是 tracking scope，访问器要放到 JSX/memo/effect 中读取。
10. **class 写法**：原生支持数组/对象 `class={['card', { active: isActive() }]}`，不再需要 `classList`/`classnames` 拼接。
11. **事件**：Solid 2 原生事件委托；`onClick={cond() ? a : b}` 只绑定一次，条件判断放进稳定 handler；原生监听器选项通过 ref 回调实现。
12. **异步**：异步计算是返回 Promise 的 `createMemo`/`createStore(fn)`，配合 `<Loading>`/`<Errored>`/`<Reveal>`、`isPending`、`action`、`createOptimistic`；不再使用 `createResource`/`<Suspense>`/`<ErrorBoundary>`。
13. **Portal**：`<Portal mount={...}>`；SSR 下 `Portal` 会抛错，必须用 `isServer` 或客户端挂载逻辑隔离。
14. **响应式 owner**：所有原语需要 owner；库内部需要脱离生命周期时用 `runWithOwner`/`createRoot` 并显式 dispose。

> 组件库代码须开启 Solid 2 dev diagnostics 跑测试，CI 中把 `STRICT_READ_UNTRACKED`、`REACTIVE_WRITE_IN_OWNED_SCOPE` 等视为失败（白名单除外）。

---

## 4. CSS-in-JS 方案

### 4.1 为什么需要自建 `@antd-solid/cssinjs`

已核实 `@ant-design/cssinjs@2.2.0` 与 `@ant-design/cssinjs-utils@2.1.3` 的 peerDependencies 均包含 React，其 `StyleProvider`、`useStyleRegister`、`useCacheToken` 等基于 React Context/Hooks，不能直接在 Solid 中使用，也违反「不引入 React 依赖」。

路线选择：

- **路线 A（推荐）**：新建内部包 `@antd-solid/cssinjs`，移植 `@ant-design/cssinjs@2.2.0` 的框架无关内核（Cache 与去重、hash 生成、stylis 解析、style 注册、keyframes、cssVar、extractStyle 等），在其上用 **Solid 2 原语** 实现 `StyleProvider`、`useStyleRegister`、`useCacheToken`、`useToken`、`createCache`。
  - 收益：无 React 依赖；class 哈希与 CSS 生成逻辑与 antd v6 同源，可通过对比测试验证兼容性；后续跟随 cssinjs 2.x 同步成本可控。
  - 成本：内核移植 + 差异测试，M0 用 PoC 验证工作量。
- **路线 B**：若上游存在可独立导入且无 React 运行时依赖的纯函数子路径，则只做 Solid 适配层。M0 验证后决定；默认按 A 设计。
- **不做** React shim（将 `react` alias 到 `solid-js`），语义不一致且破坏 SSR/编译。

### 4.2 Solid 2 适配层设计

核心原则：**样式注册必须发生在同步渲染/计算路径中，且不依赖 `createEffect`**，因为 Solid SSR 不会执行 effect；使用 `createMemo` 在读取时同步完成 token 派生与样式注册。

```ts
// 伪代码示意，实际位于 packages/cssinjs
import { createContext, useContext, createMemo, type Accessor } from 'solid-js';

const StyleContext = createContext<StyleContextValue>(defaultStyleContext);

export function StyleProvider(props: { cache?: Cache; hashPriority?: HashPriority; container?: Element; nonce?: string; children?: JSX.Element }) {
  const value = createMemo(() => ({ ...defaults, cache: props.cache ?? defaultCache, ... }));
  return <StyleContext value={value()}>{props.children}</StyleContext>;
}

// 返回 class token 访问器；在 memo 计算时把样式写入 cache（cache 为外部可变容器，不写响应式状态）
export function useStyleRegister(info: StyleInfo, styleFn: () => CSSInterpolation): Accessor<string> {
  const ctx = useContext(StyleContext);
  return createMemo(() => {
    // 读取 token/theme/props 信号，变化时自动重算
    const { hashId, wrapClassName } = registerStyleInCache(ctx().cache, info, resolveStyle(styleFn));
    return hashId;
  });
}
```

实现要点：

- **Provider 用 Context 本体**：`<StyleContext value={...}>`（Solid 2 语法），默认提供浏览器单例 cache；SSR 每请求注入独立 cache。
- **SSR 安全**：`useStyleRegister` 用 `createMemo` 返回 class 访问器，JSX 读取该访问器时在服务端同步执行，cache 中即有记录；禁止用 `createEffect` 注册。
- **响应式更新**：令牌/主题/组件 props 为信号源，memo 重算后返回新的 hash/class 并更新 cache；已生成样式自动生效，无需刷新。
- **Solid 2 约束适配**：
  - memo compute 是只读计算，不能写 signal/store；这里写入的是外部 `Cache` 对象，不触发响应式写入。
  - 主题切换导致读取发生在写后的微任务 flush 之后（Solid 2 读后写延迟），如需同步刷新可提供 `flush()` 配合；组件内样式绑定自然响应。
  - hook 接收 props 时传访问器（如 `useStyle(() => props)`），避免组件体顶层读取触发 `STRICT_READ_UNTRACKED`。
- **哈希与 CSS 兼容**：保留上游 hash/scope 规则；验收标准为相同 token + 相同 style 函数下生成 CSS 内容/class 与 antd v6 对照一致（或差异可解释并记录）。
- **cssVar 模式**：跟随 antd v6 的实现与默认策略，支持 CSS 变量输出、变量作用域前缀、动态主题只更新变量值。
- **SSR 提取**：实现与上游一致的 `createCache`、`extractStyle(cache, plain?)`、`extractStyle` 所需元数据（含 style 标签属性、styleId、hashPriority），支持 `nonce`。

### 4.3 组件样式组织

```
components/button/
├── index.ts            # 纯 re-export（无顶层副作用）
├── button.tsx          # 组件实现
├── interface.ts        # Props / 组件 token 类型
├── style/
│   ├── index.ts        # 组件样式函数（移植自 antd v6）
│   └── token.ts        # 默认 token / 组件 token 声明
└── __tests__/
```

- 从 antd v6 移植 `theme/`（token 派生、算法）和各组件 `style/` 函数；提供 Solid 版 `genStyleHooks`/`genComponentStyleHook` 适配（内部基于 `useStyleRegister` 与 token memo），返回 `useStyle` 供组件读取 class。
- 样式函数尽量逐行保留，仅替换导入来源与 Hook 适配；保留 MIT 版权声明。
- 全局 reset 不作为组件样式注入，提供可选 `antd-solid/reset.css`。
- 提供 `scripts/sync-upstream/`：拉取指定 antd 版本 → diff `theme/` 与 `components/*/style` → 生成同步清单。

### 4.4 主题计算与切换

- `ConfigProvider` 通过 Solid Context 提供主题上下文：`theme`（seed 覆写、algorithm、components 覆写、cssVar）、`componentSize`、`direction`、`locale`、`prefixCls` 等。
- token 派生链全部用 `createMemo` 构建：

```
seed token + theme.token 覆写
  → algorithm(s) → map token
  → formatToken → alias token
  → 合并 components 覆写 → 各组件 style hooks 派生 component token
```

- 动态切换：信号变化 → 微任务 flush → memo 重算 token/样式 → DOM class/样式更新；可配合 cssVar 模式降低切换成本。
- 嵌套 `ConfigProvider` 继承/覆盖行为对齐 antd。
- 暴露 `theme.useToken()`（Solid 风格，返回响应式只读对象/访问器，具体形式在 M0 定稿并文档化）、`theme` 算法、token 类型；支持 Declaration Merging 扩展组件 token。

### 4.5 RTL

- `ConfigProvider direction="rtl"` 动态切换；样式优先使用逻辑属性，或对齐 antd v6 的 RTL 转换实现；与 locale 解耦。

---

## 5. 组件 API 与架构（Solid 原生风格）

### 5.1 API 设计原则

| 维度 | 设计（Solid） | 说明 |
| --- | --- | --- |
| class/style | 主 API 为 `class` / `style`，直接支持 Solid 2 的字符串/数组/对象 `class` 写法 | 不提供 `className` React 别名（迁移文档给出替换方式） |
| Props 形态 | 属性传值，不传访问器；组件内部通过 `props.xxx` 读取保持响应式 | 复杂配置需要动态值时传函数/getter 并显式命名（如 `getPopupContainer` 仍可按 antd 语义接收函数） |
| 受控/非受控 | 保留 `value/defaultValue`、`open/defaultOpen` 语义；内部用 signal + `createMemo` 实现受控优先 | 注意 Solid 2 写后读需 flush 的时序；受控更新由父级驱动 |
| 回调 | 组件语义回调尽量对齐 antd（如 `onChange(value, option)`）；事件对象使用 Solid 原生事件，不模拟合成事件 | 解析后的值通过内部 `onInput`/`onChange` 适配 |
| children / 渲染函数 | 使用 JSX 子节点与回调 prop（如 `itemRender`/`render`）；类型为 `JSX.Element`，需要动态子节点时用 `children()` helper | 不引入 ReactNode/render-prop 约定 |
| ref | Solid 2 函数 ref：`ref={el => ...}`，可组合数组；需要 DOM 副作用用 ref 指令 | 移除 `forwardRef` 概念，所有组件通过原生 `ref` 拿到根元素 |
| 组件注册/组合 | 不依赖 `cloneElement`/`React.Children`，通过 Context、children helper、显式 slot props 组合 | 例如 Form.Item 与子控件通过 Context/registry 协作 |
| Hooks/工具 | 库内对外 hook 使用 Solid 命名习惯：响应式读取类 `useXxx` 返回访问器或 store，创建类 `createXxx` | 无 React hooks 调用顺序限制，但必须在 owner 内调用 |
| 生命周期/副作用 | `onSettled` 做挂载后初始化与清理；effect 用两参数形式；DOM 读写放 apply 阶段 | 不提供 `componentDidMount` 类 API |
| 样式与状态 | 状态用 signal/store，派生用 memo，异步用异步 memo + `<Loading>/<Errored>`，列表用 `<For>`/`createProjection` | 无 VDOM、无 `shouldComponentUpdate`，组件体不重执行 |
| 静态方法 | `message.*`、`notification.*`、`Modal.confirm/info/...` 客户端用 `@solidjs/web` 的 `render` 创建独立 root 并返回句柄（含销毁/更新），严格管理 owner dispose | SSR 下安全降级并给 dev 提示；推荐使用 `App.useApp()` 上下文实例（自动继承主题/locale） |
| 弹层与 Portal | 使用 `<Portal mount={...}>`（`mount` 传 DOM 节点/返回节点的函数）；SSR 不渲染客户端弹层 | 统一层叠上下文、动画与滚动锁定 |

> 说明：antd 的组件文档示例不能直接复制粘贴使用，文档站将提供 Solid 写法版本与「antd → antd-solid 写法对照」；必要时在文档中解释差异（如 `className` → `class`、`onChange` 的 Solid 原生事件用法等）。

### 5.2 核心内部基础能力

1. **`createControllable`（受控/非受控统一抽象）**：输入 props 访问器与 `defaultX`，返回 `[getValue, setValue]`；内部处理受控优先、Solid 2 写后读时序、事件回调顺序（`onFlush`/`onSettled` 避免与父级状态更新互相覆盖）。
2. **`useToken` / 样式 hooks**：访问器化、memo 派生；对外暴露时遵循 Solid 响应式读取规范，不在组件体顶层读值。
3. **`useLocale`**：读取 `ConfigProvider` 注入的响应式 locale。
4. **children 与 slot 工具**：基于 `children()` helper 解决动态 children 的读取与清理。
5. **ref 指令集合**：`ref={clickOutside(fn)}`、`ref={resizeObserver(fn)}`、`ref={focusTrap(...)}`、`ref={trigger(...)}` 等，替代 React 中依赖 effect/forwardRef 的 DOM 集成方式。

### 5.3 无头交互层 `@antd-solid/foundation`

antd 的行为大量依赖 React 版 `rc-*` 包，不能直接复用；按其行为模型用 Solid 2 重写为无头模块（不绑定样式，供组件与测试使用）：

| 模块 | 对标 | 关键能力 | 优先级 |
| --- | --- | --- | --- |
| Motion / Transition | rc-motion | enter/leave 状态机、CSS 动画类名、时长解析、嵌套动画、reduceMotion、SSR 初始态 | P0 |
| Portal / Layer | rc-portal | `@solidjs/web` `Portal` 封装、容器解析、SSR guard、层级管理 | P0 |
| Trigger / Align / Popup | rc-trigger、rc-align | 定位翻转/溢出、点击外部/ESC 关闭、焦点回填、虚拟触发元素、动画联动；定位底层评估 `@floating-ui/dom` 并对齐 antd 行为 | P0 |
| ScrollLocker / Resize | rc-util | 滚动锁定、尺寸观察、事件监听清理 | P0 |
| DOM/class 工具 | rc-util | 属性过滤、`pickAttrs`、尺寸/布局测量等纯函数 | P0 |
| VirtualList | rc-virtual-list | 虚拟滚动、动态高度测量、滚动定位、键盘滚动 | P1 |
| Form Store | rc-field-form | 字段注册/注销、校验（async-validator 或兼容校验器）、依赖联动、错误管理、提交 | P1 |
| Picker 面板内核 | rc-picker | 日期/时间面板、范围选择、dayjs 适配、键盘导航 | P2 |
| Tree / Cascader 模型 | rc-tree / rc-cascader | 展开/选中/半选状态、键盘、虚拟滚动 | P2 |
| Table 内核 | rc-table | 固定列、吸顶、排序/筛选/展开、合并单元格、虚拟滚动 | P2 |
| Menu / Dropdown | rc-menu | 子菜单、键盘导航、溢出折叠 | P2 |
| Upload | rc-upload | XHR/自定义上传、进度、拖拽 | P2 |
| Carousel / Slider | rc-swipe/rc-slider | 手势/拖拽/键盘 | P2 |

实现原则：

- 使用 Solid 2 原语：信号/memo/store/projection、`<For>`、`<Loading>`、`action`、`onSettled`、ref 指令；不模拟 React 生命周期。
- 无头层接口可参考 rc-* 的状态模型，便于对照行为与测试用例移植，但内部实现完全 Solid 化。
- 每个模块带独立行为测试；复杂模块（Form、Trigger、Picker、Table、TreeSelect）移植 rc-* 关键测试场景。

---

## 6. 图标与国际化

### 6.1 图标 `@antd-solid/icons`

- 基于 `@ant-design/icons-svg@4.6.0`（无框架依赖）生成/包装 Solid 图标组件，支持 `spin`、`rotate`、`twoTone`、尺寸/颜色继承等与 antd icons 一致的能力。
- 每个图标独立导出，提供子路径与按需 tree-shaking；禁止全量图标注册的副作用入口；可选脚本从 icons-svg 生成，保持与 antd 图标定义同步。

### 6.2 国际化

- `ConfigProvider locale={zhCN}` 响应式切换；`useLocale(componentName)` 返回访问器/响应式文案对象；组件在 JSX 中读取以保持响应。
- 语言包结构对齐 antd：`locale/zh_CN.ts`、`locale/en_US.ts` 等，子路径导出（`antd-solid/locale/zh_CN`），不集中 import 全量语言包。
- 日期组件：格式与文案来自组件 locale；dayjs locale 按 antd 方式由业务引入（文档说明），支持自定义日期库配置/字段格式。
- 缺失文案回退英文内置默认；zh_CN/en_US 作为基准。
- SSR 下 locale 随每次请求的 `ConfigProvider` 隔离，不依赖全局状态；RTL 由 `direction` 独立控制。

---

## 7. 仓库结构

```
antd-solid/
├── packages/
│   ├── components/                 # 主包 antd-solid
│   │   ├── src/
│   │   │   ├── _util/              # 通用 hooks/工具（createControllable 等）
│   │   │   ├── _cssinjs/           # genStyleHooks 等组件侧适配
│   │   │   ├── theme/              # token 派生、算法、ConfigProvider 主题上下文
│   │   │   ├── locale/             # 多语言包与 LocaleContext
│   │   │   ├── config-provider/
│   │   │   ├── app/
│   │   │   ├── button/
│   │   │   ├── ...
│   │   │   ├── index.ts            # 纯 re-export
│   │   │   └── reset.css
│   │   └── package.json
│   ├── cssinjs/                    # @antd-solid/cssinjs（内核移植 + Solid 2 适配）
│   ├── foundation/                 # @antd-solid/foundation（无头交互层）
│   ├── icons/                      # @antd-solid/icons
│   └── shared/                     # 内部共享类型/常量
├── playground/                     # Solid 2 + Vite 8 本地开发、antd 并排对比
├── examples/
│   ├── vite-basic/                 # Vite 8 + @solidjs/vite-plugin 消费示例
│   └── ssr-node/                   # Node SSR：renderToString/renderToStream + extractStyle + hydrate
├── tests/
│   ├── visual/                     # Playwright 截图对比 antd v6
│   └── ssr/                        # 同构与并发隔离测试
├── scripts/
│   ├── sync-upstream/              # antd 源码对比/搬运辅助
│   └── size-report.ts
├── docs/
│   └── site/                       # 组件文档站（Solid 2）
├── PLAN.md
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── package.json
```

构建产物（M0 验证后定稿）：

```
packages/<pkg>/
├── dist/          # 浏览器 ESM（generate: 'dom', hydratable: true）
│   ├── ...js
│   ├── reset.css  # 仅 antd-solid
│   └── types/     # d.ts（components 包；其它子包为 dist/*.d.ts）
├── dist-ssr/      # 服务端 ESM（generate: 'ssr', hydratable: true），JSX 包提供
├── src/           # 随包发布源码，便于调试与类型来源
└── reset.css      # antd-solid 源文件
```

- `foundation` 无 JSX，单构建；`cssinjs`、`icons`、`components` 双构建（`vite build` 与 `vite build --mode ssr`）。
- `@solidjs/web` 的 `dist` 顶层含 `template()` 等客户端 API，不能直接被 Node import，因此库必须提供 SSR 编译产物并通过 `node` 条件导出。
- 仅 ESM，无 CJS 产物。

---

## 8. 构建、按需引入与 Tree-shaking

### 8.1 工具链

- Vite 8 + `@solidjs/vite-plugin@3`（内部使用原生 `@solidjs/compiler`）；库模式/多入口 + `preserveModules: true`；TS 7 类型生成（`tsc --emitDeclarationOnly` 或等价插件）。
- 浏览器与服务端分别构建，导出条件需在 M0 用 Vite 8 + 纯 Node SSR + Solid 2 官方模板验证（Solid 2 以 `browser`/`node`/`worker`/`development` 等条件导出运行时，库需保证消费方在 SSR 与客户端都拿到正确产物）。
- 外部化 `solid-js`、`@solidjs/web`、`@solidjs/signals`（如直接引用）、`@antd-solid/*`；避免打包多份 Solid 运行时（Solid 2 对多实例敏感）。
- 禁用 TS 装饰器/实验性 React 编译器相关插件；不引入 `babel-preset-solid` / `vite-plugin-solid`（Solid 1 工具链）。

### 8.2 Tree-shaking 策略

- **无顶层副作用**：组件 `index.ts` 只做 re-export；库入口不执行 DOM 操作、全局样式注入、全量 locale/icon 注册、全局单例初始化（服务端单例 cache 仅作为函数内惰性默认或由 Provider 注入，不产生跨请求污染）。
- `sideEffects` 仅保留样式文件（如 `["**/*.css"]`）；JS 模块按纯模块处理。
- **CSS-in-JS 天然按需**：样式注册与组件渲染绑定，未使用的组件被摇掉后不会产生样式与代码；不需要额外的样式文件引入插件。
- 导出方式：
  - 根入口命名导入：`import { Button, ConfigProvider } from 'antd-solid'`（依赖 tree-shaking）。
  - 子路径导入：`antd-solid/button`、`antd-solid/locale/zh_CN`、`antd-solid/reset.css`。
  - 可选 Vite/unplugin resolver，把根入口命名导入重写为子路径导入，作为旧工具链或 tree-shaking 不佳场景的兜底。
- package.json exports 示意（最终以 M0 对 Solid 2 条件解析的验证结果为准）：

```json
{
  "name": "antd-solid",
  "type": "module",
  "sideEffects": ["**/*.css"],
  "exports": {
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
    },
    "./locale/zh_CN": {
      "types": "./dist/types/locale/zh_CN.d.ts",
      "browser": "./dist/locale/zh_CN.js",
      "node": "./dist-ssr/locale/zh_CN.js",
      "import": "./dist/locale/zh_CN.js",
      "default": "./dist/locale/zh_CN.js"
    },
    "./reset.css": "./dist/reset.css",
    "./package.json": "./package.json"
  }
}
```

> 实测结论：Vite 浏览器构建与 Vite dev 命中 `browser`/`import`；Vite SSR 构建与 Node 直接 import 命中 `node`。条件顺序 `types` → `browser` → `node` → `import` → `default`。


- 体积验收：`scripts/size-report.ts` + `size-limit`/CI 阈值，记录单独引入 `Button`/`Select`/`Table` 的 gzip 体积；Rollup visualizer 检查误带入；CI 静态检查入口副作用。

---

## 9. 服务端渲染（SSR）

### 9.1 目标

- 支持 `@solidjs/web` 的 `renderToString` / `renderToStream` 服务端渲染与客户端 `hydrate`。
- 首屏 HTML 包含全部使用到的组件样式，无 FOUC；hydration 后不复用/重复注入导致闪烁或冲突。
- 多请求并发隔离：不得在模块级共享可变 cache/token/locale 状态（Solid 2 官方也强调：模块作用域跨请求共享，只放常量）。

### 9.2 标准用法（示意，具体 API 形状 M0 按 Solid 2 实际导出验证）

```tsx
import { renderToString } from '@solidjs/web';
import { createCache, extractStyle } from '@antd-solid/cssinjs';
import { StyleProvider, ConfigProvider, Button } from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';

const cache = createCache(); // 每个请求独立

const html = renderToString(() => (
  <StyleProvider cache={cache} nonce={nonce}>
    <ConfigProvider locale={zhCN} theme={{ algorithm: 'dark' }}>
      <App />
    </ConfigProvider>
  </StyleProvider>
));

const cssText = extractStyle(cache);
// 将 html 与 cssText 注入响应（cssText 放在 <head>）
```

### 9.3 关键实现要求

1. **同步样式注册**：CSS-in-JS 的 token 派生与 style 注册全部用 `createMemo` 并在渲染读取时同步执行；SSR 不会执行 `createEffect`，使用 effect 会导致样式缺失。
2. **每请求上下文**：`createCache()`、主题上下文、locale 在每次 render 的组件树内创建；禁止使用模块级单例 store/cache 承载请求数据。
3. **SSR 与客户端一致**：
   - 服务端/客户端使用相同 `ConfigProvider`/`StyleProvider` 配置（hashPriority、prefixCls、nonce、theme、locale）。
   - 服务端客户端分别构建（node/browser 条件），但组件逻辑同源；禁止在渲染路径随机生成 id，统一用 `createUniqueId()` 并确保 hydration 匹配。
   - `isServer` 分支仅影响客户端专属逻辑，首屏可渲染内容需保持结构一致；不要用 `isServer` 直接改变首屏 DOM 结构导致 hydration mismatch（必要时用 `onSettled`/客户端挂载后增强）。
4. **浏览器 API 隔离**：`window`/`document`/`matchMedia`/`ResizeObserver`/`getComputedStyle` 等只能在 `onSettled`/ref 指令/effect apply 中访问；SSR 阶段仅渲染初始状态。
5. **Portal/弹层**：Solid 2 的 `Portal` 在服务端会抛错，必须条件渲染或延迟到客户端挂载；`Modal`/`Drawer` 初始关闭时不渲染 Portal，默认 `open` 的 SSR 行为需对齐 antd 并记录差异。
6. **异步与流式 SSR**：
   - 使用 Solid 2 的 `<Loading>`/`<Errored>`/`<Reveal>` 组织异步内容；SSR 示例覆盖 `renderToString` 与 `renderToStream`。
   - 流式场景下样式可能晚于 shell 产生：首版先支持阻塞式/完整提取模式（等待流完成再提取，或预渲染收集）；后续实现分块样式收集/内联并输出对应 style，文档说明限制与推荐用法。
   - hydration 采用 `@solidjs/web` 的 `hydrate`，异步数据采用 Solid 2 的服务端序列化机制，不在库内自建数据缓存。
7. **静态方法**：`message`/`notification`/`Modal.confirm` 在服务端无 DOM，安全 no-op 并 dev 警告；推荐 `App.useApp()`。
8. **样式提取**：`extractStyle(cache, plain?)` 输出 `<style data-rc-order=...>` 与 plain CSS 两种模式；支持 `nonce`、`hashPriority`、`container` 与上游一致。

### 9.4 SSR 测试

- 同构一致性测试：同一棵组件树服务端渲染 + 客户端 `hydrate`，断言无 hydration 警告/报错、DOM 与类名/样式一致。
- 并发隔离：同时执行多个不同 theme/locale 的 SSR 请求，验证 CSS 与 HTML 不互相污染。
- 流式 SSR 测试：`renderToStream` 输出完整、样式无缺失（按选定方案断言）。
- 纯 Node 示例（`examples/ssr-node`）纳入 CI。

---

## 10. 测试与质量保障

- **单元/组件测试**：Vitest 5 + `@solidjs/testing-library`（Solid 2 兼容版本，M0 验证）；覆盖受控/非受控、事件回调参数、键盘/焦点、禁用态、边界数据、主题切换后的 class/样式。Solid 2 下注意 `flush()` 后断言 signal/store 状态。
- **行为对照**：移植 rc-* 与 antd 关键测试场景到 Solid 测试，覆盖复杂无头层（Form、Select、Picker、Table、Tree、Menu、Trigger、Motion）。
- **视觉回归**：Playwright 并排渲染 antd v6 官方 demo 与 antd-solid 对应 demo，相同 token/尺寸下截图 diff；覆盖亮/暗、紧凑、RTL。
- **SSR 测试**：见 9.4；并覆盖 Vite 消费示例和 hydration。
- **类型测试**：`tsd`/`vitest typecheck`，重点覆盖主题/组件 token 类型、组件 props 类型、context 默认值类型。
- **可访问性**：axe-core 检查关键组件。
- **诊断检查**：测试中拦截 Solid 2 dev diagnostics，禁止 `STRICT_READ_UNTRACKED`、`REACTIVE_WRITE_IN_OWNED_SCOPE` 等回归。
- **构建与体积**：exports 条件解析测试、SSR/CSR 构建产物 smoke test、size-limit、依赖树中无 React。
- **CI**：lint（ESLint + Prettier）、typecheck、unit、SSR、build、size、退化检测；视觉回归按需/定时触发。
- **兼容性文档**：`docs/compatibility.md` 记录组件对照的 antd 版本、已实现能力、Solid 风格差异、已知问题。

---

## 11. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| Solid 2 生态仍在迁移（testing-library 为 rc、Start peer 未更新、部分第三方 primitives 仅支持 v1） | 工具链阻塞/隐性不兼容 | 锁定已验证版本；避免依赖未兼容 Solid 2 的第三方库；测试/基础层优先自研；M0 验证测试方案与 SSR 方案 |
| `@ant-design/cssinjs` 内核移植成本 | 进度风险 | M0 先做最小 PoC（Button + extractStyle + 动态主题）；保留最小必要内核，特性逐步补齐 |
| Solid 2 写后读延迟与严格响应式约束（owned scope 禁止写、组件体禁止顶层读） | 受控组件交互时序 bug、开发告警 | 建立内部编码规范与 hooks 适配（访问器入参、memo 派生、`onFlush`/`onSettled` 处理时序）；CI 开启 diagnostics 拦截回归；测试加 `flush()` |
| rc-* 复杂行为重写不足 | 交互细节偏差 | 先定义无头层模型，移植关键测试；复杂组件分批交付并记录差异 |
| SSR streaming 样式提取时序 | 样式闪烁/缺失 | 首版阻塞式/完整提取，后续分块内联方案；SSR 集成测试纳入 CI |
| 上游 antd v6 / cssinjs 演进 | 版本漂移 | 锁定基准版本；`sync-upstream` 对比脚本；样式/token 文件保留来源标记；升级独立 PR 跑全量视觉/单测 |
| 用户误按 React/antd 写法使用 | 上手成本与问题 | 文档提供 Solid 2 写法与 antd 对照、迁移指南；类型与 dev 警告给出明确提示 |
| tree-shaking 退化、包体积膨胀 | 按需引入失效 | 无顶层副作用约束、exports 子路径全覆盖、size-limit、CI 检查、Rollup visualizer |
| 动态主题切换性能 | 大量组件重算样式 | cssVar 模式优先、token memo 化、样式缓存、切换基准测试 |
| 许可证合规 | 发布风险 | 只复用 MIT 代码（antd、cssinjs、icons-svg 等），保留版权声明与 `NOTICE`；新增依赖做许可证扫描 |
| 多份 Solid 运行时 | 运行时异常（Solid 对多实例敏感） | `solid-js`/`@solidjs/web` 设为 peer，构建外部化，CI 检查依赖去重 |

---

## 12. 里程碑与交付计划

> 每个里程碑以「可运行 + 可验证 + 有测试/示例」为完成标准。

### M0：Solid 2 工具链与全链路 PoC（已完成，视觉对比与 lint 顺延）

- [x] 初始化 pnpm monorepo + TS 7 + Vite 8 + `@solidjs/vite-plugin@3` + Vitest 5；配置 `jsxImportSource: "@solidjs/web"`、Node >= 22.12。（ESLint/Prettier/changesets 尚未配置）
- [x] 验证 Solid 2 测试方案：`@solidjs/testing-library@1.0.0-rc.2` + `flush()` 可用；暂未接入 dev diagnostics 拦截。
- [x] 自建 `@antd-solid/cssinjs` 最小内核：`createCache`、`StyleProvider`、`useStyleRegister`、`registerStyle`、`serializeStyle`、`extractStyle`、stylis 前缀/嵌套、`:where(.hash)` 作用域。（`useCacheToken`/cssVar 未实现）
- [x] 移植 antd v6 token 闭环：seed/map/alias、`defaultAlgorithm`/`darkAlgorithm`/`compactAlgorithm`、`ConfigProvider theme` 动态切换、`useToken`/`useConfig`/`getDesignToken`。
- [x] `Button` 端到端 PoC：样式函数移植 → variant/color CSS 变量体系 → 亮/暗/紧凑切换 → SSR 样式提取 → jsdom hydration 验证（无报错、交互生效、样式标签不重复）；后续已按 antd v6.7.5 对齐 `font-family`/`box-sizing`/icon baseline/loading motion 等细节，并补齐 Wave 波纹、`autoInsertSpace`、`loading={{ delay, icon }}`、`iconPlacement`、`autoFocus` 与链接禁用语义。
- [x] 确定 Solid 2 库构建与 exports 条件方案：`dist`（DOM）+ `dist-ssr`（SSR）双产物，`browser`/`node` 条件导出；`examples/vite-basic` 与 `examples/ssr-node` 构建并运行通过。
- [x] 包体积报告脚本 `scripts/size-report.mjs`（`pnpm size`）。（Playwright 视觉对比 PoC 顺延）

### M1：基础设施完整化（部分完成）

- [~] `@antd-solid/cssinjs`：container、nonce、extractStyle、嵌套/at-rule、缓存隔离已实现；cssVar、keyframes、hashPriority 未实现。
- [~] `@antd-solid/foundation`：已实现 `createControllable`（受控/非受控统一抽象）；motion、portal、trigger/align、scroll locker、resize observer、DOM/class 工具待实现。
- [x] `@antd-solid/icons`：基于 `@ant-design/icons-svg` 的 Solid 2 图标组件与双端构建（24 个常用图标 + 测试）。
- [~] `ConfigProvider`/主题/语言上下文已实现；`zh_CN`/`en_US`、`useLocale` 与切换测试完成；`App` 浮层反馈（message/notification/modal UI）待 M3。
- [ ] `scripts/sync-upstream` 与 CI（lint/type/unit/SSR/build/size）待建立；当前可手工运行 `pnpm typecheck`/`pnpm build`/`pnpm test`/`pnpm size`。

### M2：基础组件与表单输入第一批

- 基础：`Button`、`Typography`、`Space`、`Flex`、`Layout`、`Divider`、`Grid (Row/Col/useBreakpoint)`、`Splitter`、`Masonry`、`ConfigProvider`、`App` 已实现。
- 数据展示（M3 提前完成）：`Avatar`、`Badge`、`Card`、`Carousel`、`Collapse`、`Descriptions`、`Empty`、`Image`、`Tag` 已实现并接入导出、样式、测试、文档与文档站「数据展示」分组。
- 表单与输入：`Input`（含 `TextArea`）已实现；`InputNumber`、`Checkbox`、`Radio`、`Switch`、`Rate`、`Slider`、`Select`、`AutoComplete`、`Mentions`、`Form` 待实现。
- 验收：常用 antd demo 视觉对比通过；Form 校验/依赖/联动测试；按需引入与体积基线达标。

### M3：反馈与展示组件

- 反馈：`Alert`、`Progress`、`Result`、`Skeleton`、`Spin`、`Watermark` 已实现并接入导出、样式、测试、文档与文档站「反馈」分组；`Message`、`Notification`、`Modal`、`Popconfirm`、`Drawer`、`Tooltip`、`Popover` 待实现。
- 展示：`Card`、`Avatar`、`Badge`、`Tag`、`Empty`、`Descriptions`、`Collapse`、`Image`、`Carousel` 已实现；`Statistic`、`Timeline`、`Tabs`、`List`、`QRCode`、`Segmented` 待实现。
- 验收：静态方法客户端/SSR 行为；动画与触发层复用；Portal 与 SSR 隔离。

### M4：导航与复杂数据组件

- 导航：`Breadcrumb`、`Dropdown`、`Menu`、`Pagination`、`Steps`、`Anchor`、`Affix`、`FloatButton`、`Tour`。
- 复杂：`DatePicker`/`TimePicker`、`Calendar`、`Cascader`、`TreeSelect`、`Tree`、`Transfer`、`Upload`、`Table`、`ColorPicker`（以 antd v6 组件清单最终核对）。
- 验收：虚拟滚动、日期范围内核、表单集成、Table 固定列/排序筛选、视觉对比与性能测试。

### M5：发布与生态

- [~] 文档站已提供 `docs/site`（Markdown 文档、实时示例、主题/语言切换、代码高亮与目录）；静态部署、搜索与视觉回归按需后续补充。
- [ ] SSR 完整示例与流式 SSR 结论；SolidStart 支持 Solid 2 后补充适配示例。
- [ ] 性能与体积优化（样式注册去重、cssVar、tree-shaking 基线）。
- [ ] 首个正式版本发布与 changesets 流程；建立跟随 antd 版本的同步节奏。

---

## 13. 立即执行的下一步

1. 确认第 1.4 节待确认项（包名、Solid 2 版本基线、API 风格、许可证）。
2. 启动 M0：搭好 Solid 2 + Vite 8 + `@solidjs/vite-plugin@3` 的 monorepo 骨架，用最小 `Button` 打通「Solid 2 组件 + `@antd-solid/cssinjs` 适配 + 动态主题 + SSR 提取/hydration + 视觉对比」整条链路。
3. 以 M0 结果回填本文档：确定 cssinjs 移植模块边界、Solid 2 构建/exports 条件、测试与 SSR 集成 API 的最终形态，然后进入 M1。
