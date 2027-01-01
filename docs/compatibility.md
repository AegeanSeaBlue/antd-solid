# 兼容性与已知差异

- 基准：`antd@6.7.5`（主题 token、算法、组件样式与交互语义）
- 运行时：`solid-js@2.0.6`、`@solidjs/web@2.0.5`（peer 范围 `^2.0.0`）
- 工具链：`vite@8.4.6`、`@solidjs/vite-plugin@3.0.1`、`typescript@7.1.2`、`vitest@5.1.2`
- 不依赖 React / react-dom；产物与运行时依赖不含 React。

## 已实现能力总览

| 领域 | 状态 | 说明 |
| --- | --- | --- |
| CSS-in-JS 内核 | ✅ 基础可用 | `createCache`、`StyleProvider`、`useStyleRegister`、`registerStyle`、`serializeStyle`、`extractStyle`、`:where(.hash)` 作用域、嵌套/at-rule、浏览器注入与 SSR 提取 |
| 主题体系 | ✅ 基础可用 | seed/map/alias token、`defaultAlgorithm`、`darkAlgorithm`、`compactAlgorithm`、运行时切换、嵌套继承、组件 token 覆盖、`useToken`/`getDesignToken` |
| 国际化 | ✅ 基础可用 | `zhCN`、`enUS`、`ConfigProvider.locale`、`useLocale`、动态切换；已覆盖 Input/Typography/Splitter/Empty/Collapse/Image/Carousel/Alert 文案 |
| 按需引入 / tree-shaking | ✅ | ESM、32 个子路径导出（含 `reset.css`）、`sideEffects` 仅 CSS、无顶层副作用、双端构建（`browser`/`node`） |
| SSR | ✅ | `renderToString` + 每请求 `createCache` + `extractStyle` + `generateHydrationScript` + 客户端 `hydrate`；示例与测试已验证 hydration 无警告/无重复样式 |
| 服务端构建条件 | ✅ | `dist`（DOM，hydratable）与 `dist-ssr`（SSR，hydratable），`exports` 同时提供 `browser`/`node`/`import`/`default`/`types` |
| 测试 | ✅ 基础 | Vitest 5 + `@solidjs/testing-library`；客户端 90 项、SSR 6 项、hydration 冒烟 7 项断言通过 |
| 体积报告 | ✅ | `pnpm size` 输出根入口与各组件子路径 gzip 体积 |
| 视觉回归 | ⏸ 暂缓 | 按要求暂不引入 Playwright，后续需要时再补 |
| Lint/Prettier、changesets、CI | ⏳ 未配置 | M1 补齐 |

## 组件完成度

### 基础组件（已实现）

| 组件 | antd 对应 | 已实现要点 | 已知差异 / 未实现 |
| --- | --- | --- | --- |
| `Button` | Button | `type`/`variant`/`color`/`danger`/`ghost`/`shape`（含 `square`）/`size`/`block`/`loading`（布尔或 `{ delay, icon }`）/`icon`/`iconPlacement`（`iconPosition` 兼容别名）/`autoInsertSpace`/`autoFocus`/`tabIndex`/`href`；antd v6.7.5 对齐的 CSS 变量 variant 体系（font-family、box-sizing、icon baseline、focus ring、ghost/disabled/loading/motion）；Wave 波纹（`ConfigProvider.wave` 的 `disabled`/`showEffect`/`triggerType`）；两汉字自动空格；`<a>` 禁用语义；RTL 类；`LoadingOutlined` 旋转图标；暗色/紧凑 token 响应 | 无 `Button.Group`/`Button.__ANT_BUTTON`/`Space.Compact`；无 antd v6 的 `classNames`/`styles` 语义化插槽；`ConfigProvider` 暂无 `button` 组件级默认配置；`autoInsertSpace` 仅对纯文本子节点生效（JSX 元素内文字不拆字加空格） |
| `Input` | Input | 受控/非受控；`onChange(value, event)`；`onInput` 原生事件；`allowClear`（本地化 aria-label）；`prefix`/`suffix`；`addonBefore`/`addonAfter`；`size`/`status`/`variant`；`showCount`/`maxLength`；`TextArea` + `showCount` + `autoSize` 基础高度自适应 | 无 `Input.Search`/`Input.Password`/`Input.OTP`/`Input.Number`；`TextArea.autoSize` 的 `{ minRows, maxRows }` 仅类型保留，实际按内容自适应；`TextArea` 的 `prefix` 类型存在但未渲染；`status` 不校验内容合法性 |
| `Typography` | Typography / Title / Text / Paragraph / Link | `type` 语义色；`strong`/`italic`/`underline`/`delete`/`code`/`mark`/`keyboard`/`disabled`；`ellipsis` 单行/多行 clamp；`copyable`（Clipboard API + 成功态 2 秒）；`editable`（Enter/失焦提交、Esc 取消、`maxLength`）；`Link` 自动 `rel`；本地化 aria-label | 无 `ellipsis.expandable`/`tooltip`/`symbol`；复制/编辑按钮无 tooltip 与键盘快捷键细节；`Link` disabled 仅阻止默认跳转并移除 href（保留 `a` 元素）；不自动插入中文间距 |
| `Space` | Space | `size`（预设/number/二元组）、`direction`、`align`、`wrap`、`split`；Solid `children()` 遍历并包裹 `.ant-space-item` | 无 `Space.Compact` |
| `Flex` | Flex | `vertical`、`wrap`、`justify`、`align`、`gap`、`flex`、`component`；与 antd 相同的 gap 映射 | 无 `Flex.Compact` 等衍生组件 |
| `Divider` | Divider | `horizontal`/`vertical`、`dashed`、`plain`、`orientation`（`left`/`right`/`start`/`end`/`center`）、`orientationMargin`、`size`、文本内容；`role="separator"` + `aria-orientation` | 无 `variant` 新命名（请用 `orientation`）；无主题 token 定制项 `colorSplit` 之外的高级选项 |
| `Layout` / `Header` / `Content` / `Footer` / `Sider` | Layout | Sider 可折叠（受控/非受控、`onCollapse(collapsed, 'clickTrigger')`）、`width`/`collapsedWidth`、自定义 `trigger`、`theme`、`reverseArrow`；`Layout` 通过 Context + CSS `:has` 自动添加 `ant-layout-has-sider` | 无 `Sider` 响应式断点（`breakpoint`/`onBreakpoint`，类型中的 `'responsive'` 事件来源暂未触发）；触发器默认箭头为字符 `‹`、aria-label 暂为英文；Header 高度固定 64（无 `headerHeight` token 定制） |
| `Grid` / `Row` / `Col` / `useBreakpoint` | Grid | 24 栅格；`gutter`（数字/字符串/响应式映射/二元组）、`align`/`justify` 响应式、`wrap`、`RowContext`；`Col` 的 `span`/`offset`/`push`/`pull`/`order`/`flex` 与 `xs`–`xxxl` 响应式对象、CSS 变量 `--ant-col-*-flex`、媒体查询样式；`useBreakpoint` 返回访问器并安全支持 SSR；样式与媒体查询对齐 antd v6.7.5 | 仅支持函数 ref；`Grid` 仅含 `useBreakpoint`（无 `Grid.Row`/`Col` 静态属性）；未实现旧版 `useBreakpoint` 的 options 参数；`useBreakpoint` 在 SSR/首帧返回 `{}` |
| `Splitter` / `Splitter.Panel` | Splitter | `orientation`/`vertical`/`layout`、面板 `size`/`defaultSize`/`min`/`max`/`resizable`、鼠标与触摸拖拽、双击回调、`lazy` 预览条、折叠/展开（全局/面板级、可见模式、自定义图标、`motion`）、`destroyOnHidden`、语义 `classNames`/`styles`、RTL、a11y aria 属性、locale 折叠文案；组件 token `splitBarSize`/`splitTriggerSize`/`resizeSpinnerSize`/`splitBarDraggableSize` | 仅识别 `Splitter.Panel` 子节点；拖拽条暂无键盘调整尺寸；`layout` 与 `collapsibleIcon` 为弃用别名；折叠条 `aria-label` 依赖 locale 或自定义图标 |
| `Masonry` | Masonry | 响应式 `columns`（数字/断点映射，默认 3）、`gutter`、`items`、`itemRender`、贪心最短列布局、`item.column`、DOM 实测 + `ResizeObserver` + `fresh` 条目监听、`onLayoutChange`、条目出现/离开淡入淡出与位置过渡、`classNames`/`styles`、RTL、资源 load/error 重测 | 服务端/首帧不测量（容器高度 0，客户端挂载后定位）；`item.height` 字段保留但不直接使用；无虚拟滚动；条目独立淡入淡出未跟随 `prefers-reduced-motion` |
| `Avatar` / `Avatar.Group` | Avatar | 图片/图标/字符头像；响应式 `size`（断点映射）与数字尺寸；文本通过 `ResizeObserver` + resize 自动缩放；图片失败 `onError` 回退；`Avatar.Group` 最大数量与 `+N` 占位 | 无 Popover 展开隐藏头像（`maxPopover*` 仅保留类型）；`Avatar.Group` 通过 context 传递 size/shape |
| `Badge` / `Badge.Ribbon` | Badge | `count` 数字/字符串/元素、`overflowCount`、`showZero`、`dot`、`size`、`status`、`text`、预设/状态/自定义 `color`、`offset`、`title`；`Badge.Ribbon` 起始/结束位置与颜色；语义 `classNames`/`styles`；动画 keyframes 与 RTL | `count` 不支持函数形式（antd v6 的 count 渲染函数未实现）；`Badge` 无独立 `displayComponent` 等高级定制 |
| `Card` / `Card.Grid` / `Card.Meta` | Card | 标题/extra/cover/actions/Meta；`Card.Grid` 描述符解析与 contain-grid；loading 占位灰条；`bordered`/`variant`/`size`/`type="inner"`；简化 `tabList`（受控/非受控 activeTabKey、onTabChange、tabProps、tabBarExtraContent）；语义 `classNames`/`styles` | 页签为简化原生按钮头，不复用完整 Tabs 结构与键盘漫游；loading 仅灰条占位；无 `Card` 的 `headStyle` 弃用之外的全部 antd 细节 |
| `Carousel` | Carousel | 循环切换、`dots`、`arrows`/自定义箭头、`dotPlacement`/`dotPosition`、`vertical`、`autoplay`（含 dotDuration 进度动画）、`autoplaySpeed`、`initialSlide`、`effect='scrollx'\|'fade'`、`speed`、`beforeChange`/`afterChange`、`rtl`、基础指针拖拽、ref API（goTo/next/prev/autoPlay/pause/nativeElement）；完整 slick 风格样式与 keyframes | 重写实现而非完整 react-slick：不支持 `slidesToShow`/`slidesToScroll`/`responsive`/`adaptiveHeight`/`variableWidth`/`centerMode`/`asNavFor`；无触摸多点手势与无缝克隆循环；`speed` 动画结束时才触发 afterChange |
| `Collapse` / `Collapse.Panel` | Collapse | `items` 与 `Collapse.Panel` 描述符、受控/非受控 `activeKey`、`accordion`、`bordered`/`ghost`/`size`、`expandIconPlacement`/`expandIconPosition`、自定义 `expandIcon`、`collapsible`（header/icon/disabled）、`destroyOnHidden`/`destroyInactivePanel`、`forceRender`、键盘 Enter/Space、aria 与本地化图标标签、语义插槽 | 无 `Collapse.Panel` 的额外废弃 props（如 `header` 兼容保留），无动画高度过渡（直接显示/隐藏面板）；子面板需为直接子节点描述符 |
| `Descriptions` / `Description` | Descriptions | `items` 优先与子节点描述符解析；响应式 `column` 与 `span`（数字/`filled`/断点映射）、自动拆行与补跨度；`bordered`/水平/垂直布局、`colon`、`size`、标题/extra、语义与单项样式；RTL | `Description` 为同一 descriptor 的别名导出，不可单独渲染；未实现 `Descriptions` 的 `labelStyle` 以外全部 antd 细粒度 CSS 语义类 |
| `Empty` | Empty | `PRESENTED_IMAGE_DEFAULT`/`PRESENTED_IMAGE_SIMPLE` 动态 token 着色 SVG、字符串/元素/函数自定义图片、`imageStyle`、`description` 本地化与隐藏、footer children、语义插槽、RTL | 默认 SVG 占位图按 antd 形状重绘但细节简化；无额外 Empty 预设 |
| `Image` / `PreviewGroup` | Image | 图片占位/失败回退/error 态、封面遮罩（自定义节点与位置）、点击预览；缩放/旋转/翻转/滚轮缩放、关闭、分组切换与进度、键盘 Esc/方向键、遮罩/模糊/自定义工具栏；`PreviewGroup` 支持 children 注册与 `items`、受控 open/visible/current/onChange；SSR 首帧不渲染浮层 | 预览浮层直接渲染在组件 DOM 树内而非 Portal；未实现手势拖拽平移、Pinch 缩放与进度条动画；`preview.maskClassName` 仅保留类型 |
| `Tag` / `CheckableTag` / `CheckableTagGroup` | Tag | `variant`（filled/solid/outlined）、预设/状态/自定义颜色与 `-inverse` 兼容、可关闭（受控 defaultPrevented）/键盘/禁用、`href` 链接、图标与自定义 closeIcon；`CheckableTag` 键盘切换；`CheckableTagGroup` 单/多选受控非受控；语义插槽与 RTL | 自定义颜色填充背景固定使用 95% 亮度 HSL（antd 按算法近似）；无 `Tag.CheckableTag` 的 `onChange` 旧值参数细节；RTL 额外类 |
| `Alert` | Alert | `type`（success/info/warning/error）、`variant`（outlined/filled）、`title`/`message`、`description`、`showIcon`/`icon`、`action`、`banner` 默认 warning 与默认图标、`closable` 配置（`closeIcon`/`onClose`/`afterClose`/`disabled`/ARIA）与离场动画、旧 `closeText`/`closeIcon`/`onClose`/`afterClose` 兼容、`Alert.ErrorBoundary`（Solid `<Errored>`）、语义插槽、locale 关闭文案、RTL | 离场动画用定时器模拟而非 Transition 事件；`Alert.ErrorBoundary` 能力取决于 Solid `<Errored>` |
| `Progress` | Progress | `line`/`circle`/`dashboard`、`steps`（数字或 `{count,gap}`）、`percent`/`format`/`showInfo`/`status` 自动 success、线形渐变与圆形 conic-gradient 渐变、`success` 双段轨道、`railColor`/`trailColor`、`size` 数字/元组/对象/预设、`strokeWidth`/`strokeLinecap`、`percentPosition`（inner/outer + align）、`gapDegree`/`gapPlacement`/`gapPosition`、`rounding`、≤20 内联小圆、语义插槽、`role=progressbar` ARIA、RTL、SSR 关键帧 | 渐变圆形基于 SVG mask + foreignObject 实现；与 antd 在极端 strokeLinecap/步进细节上可能存在像素差异 |
| `Result` | Result | `status`（success/error/info/warning/403/404/500，数字或字符串）、内联 SVG 异常插画与 `PRESENTED_IMAGE_403/404/500`、`icon` 覆盖/`null`/`false` 隐藏、`title`/`subTitle`/`extra`/`children` body、语义插槽、RTL、导出 `IconMap`/`ExceptionMap` | 插画由 antd React SVG 自动转换为 Solid JSX，个别属性细节可能与上游略有差异 |
| `Skeleton` | Skeleton | `loading`/`active`/`round`、`avatar`/`title`/`paragraph` 布尔或配置与自动推导、子组件 `Button`/`Avatar`/`Input`/`Image`/`Node`（`size` 数字/预设、`shape`、`block`、`active`、`classNames`/`styles` root/content）、主组件语义插槽、`ant-skeleton-loading` 动画、RTL | 子组件语义插槽仅支持对象形式（不支持函数式 resolver）；与 antd 自动推导规则保持一致 |
| `Spin` | Spin | 独立/包裹/`fullscreen` 三种形态、`spinning`/`delay`、`size` 预设、`description`（及 `tip` 兼容）、自定义 `indicator` 与 `Spin.setDefaultIndicator`、`percent` 数字或 `'auto'` 自动递增（200ms 分段策略）、Looper + 圆形进度 SVG、`aria-live`/`aria-busy`/`role=progressbar`、语义插槽（root/section/indicator/description/container，兼容 tip/mask）、RTL | `percent` 进度环为内置默认指示器的一部分，自定义 `indicator` 时不显示进度环 |
| `Watermark` | Watermark | Canvas 文本/多行逐行字体/图片水印（图片失败回退文本）、`font`/`gap`/`offset`/`rotate`/`zIndex`、Canvas 自动测量与 `width`/`height` 覆盖、MutationObserver 防篡改与 `onRemove`、根容器 `position/overflow` 守护、`inherit` + `WatermarkContext` + `usePanelRef`、客户端 effect 绘制 SSR 安全 | 水印绘制仅在客户端挂载后执行；嵌套 Watermark 各自渲染独立水印层，通过上下文注册子节点由父级统一绘制（与 antd 一致） |
| `App` | App | 提供 `AppContext`、`useApp`、根容器 `.ant-app` 及 token 样式；`message`/`notification`/`modal` 返回安全占位句柄（`key`、`destroy()`、`then()`），可在 SSR 调用 | **消息/通知/确认框 UI 尚未实现**（占位 API，不展示任何浮层）；`AppProps` 的 `message`/`notification` 配置当前仅保留类型；`useApp` 必须在 `<App>` 内调用 |
| `ConfigProvider` | ConfigProvider | `prefixCls`、`theme`（token/algorithm/components/inherit）、`locale`、`componentSize`、`direction`、`wave`（`disabled`/`showEffect`/`triggerType`，嵌套浅合并）、`getPopupContainer`；响应式上下文 getter；嵌套合并 | 未实现 `theme.cssVar`、`token` 合并模式（antd 的 override/merge 语义）、组件级 `ConfigProvider.config` 静态方法与 `button` 等组件默认配置对象、`modal`/`popup` 专属配置 |
| `@antd-solid/icons` | @ant-design/icons | 24 个常用图标：`LoadingOutlined`、`SearchOutlined`、`CloseOutlined`、`CloseCircleFilled`、`CheckOutlined`、`DownOutlined`、`LeftOutlined`、`RightOutlined`、`UpOutlined`、`PlusOutlined`、`MinusOutlined`、`CopyOutlined`、`EditOutlined`、`EyeOutlined`、`EyeInvisibleOutlined`、`InfoCircleOutlined`、`CheckCircleOutlined`、`WarningOutlined`、`CloseCircleOutlined`、`ZoomInOutlined`、`ZoomOutOutlined`、`RotateLeftOutlined`、`RotateRightOutlined`、`SwapOutlined`；支持 spin/rotate/color/title/style | 静态渲染 SVG；spin 使用 SVG SMIL `animateTransform`（无 CSS 注入）；图标集合远少于全量 `@ant-design/icons`；`style` 字符串仅作用于外层 span 合并 |

### 计划中组件

按 `PLAN.md` 里程碑分批交付，尚未实现：InputNumber、Checkbox、Radio、Switch、Rate、Slider、Select、AutoComplete、Mentions、Form、Message、Notification、Modal、Popconfirm、Drawer、Tooltip、Popover、Statistic、Timeline、Tabs、List、QRCode、Segmented、Breadcrumb、Dropdown、Menu、Pagination、Steps、Anchor、Affix、FloatButton、Tour、DatePicker/TimePicker、Calendar、Cascader、TreeSelect、Tree、Transfer、Upload、Table、ColorPicker。

## Solid 差异（与 antd/React 对比）

| 主题 | antd（React） | antd-solid（Solid 2） |
| --- | --- | --- |
| 自定义 class | `className` | `class`（支持字符串、数组、对象） |
| 样式 | `style` object camelCase | `style` 支持字符串或 kebab-case 对象（Solid 2 类型要求） |
| ref | `ref` + `forwardRef` | 函数 ref：`ref={(el) => ...}`，无需 `forwardRef` |
| 子节点类型 | `ReactNode` | `JSX.Element` / Solid 子节点 |
| 事件 | React SyntheticEvent | 原生 DOM 事件；Input 的 `onChange(value, event)` 为语义回调，原生输入事件用 `onInput` |
| 受控值 | `value` + `onChange` | 相同语义；用 signal 驱动 `value={x()}`，在回调中 `setX` |
| Context | `<Ctx.Provider value>` | `<Ctx value>` |
| Hooks | `useState`/`useMemo`/`useEffect` | `createSignal`、`createMemo`、`createEffect(compute, apply)`、`onSettled`，组件函数只执行一次 |
| 子节点处理 | `React.Children` / `cloneElement` | `children()` helper；布局类组件通过包裹元素/直接渲染子节点实现 |
| 主题算法 | `theme.darkAlgorithm` / `'dark'` 字符串示意 | 必须传入函数：`darkAlgorithm`、`defaultAlgorithm`、`compactAlgorithm` 或自定义 `(seed, map) => map` |
| 样式内核 | `@ant-design/cssinjs`（peer React） | `@antd-solid/cssinjs`（Solid 2 适配，无 React 依赖） |
| 类名哈希 | cssinjs 生成的 `css-dev-only-do-not-override-*` / `css-*` | `css-<hash>`，选择器使用 `:where(.css-xxx)` 降优先级 |
| locale 切换 | ConfigProvider 传对象 | 相同，但通过 signal 切换 `locale={signal()}` 即可响应式更新 |

## 测试与验证现状

- `pnpm typecheck`：4 个包全部通过。
- `pnpm test`：客户端 90 项 + SSR 6 项全部通过；覆盖受控/非受控、事件参数、Button 样式/Wave/autoInsertSpace/loading 延迟、Grid 响应式断点与媒体查询、Splitter 拖拽/懒预览/折叠、Masonry 测量/布局/过渡、9 个数据展示组件（Avatar/Badge/Card/Carousel/Collapse/Descriptions/Empty/Image/Tag）以及 6 个反馈组件（Alert/Progress/Result/Skeleton/Spin/Watermark）的交互与样式、主题切换、暗色/紧凑算法、locale、SSR 样式提取与缓存隔离。
- `pnpm build`：`cssinjs`、`foundation`、`icons`、`components` 均产出 `dist/`（及 JSX 包的 `dist-ssr/`）与类型声明；`examples/vite-basic` 消费构建产物构建成功；`examples/ssr-node` 构建并由 Node 服务端返回完整 HTML + `<style>` + hydration 脚本；使用 `pnpm test:hydration`（`scripts/hydration-smoke.mjs`）在 jsdom 中对构建产物执行 hydrate 验证：无报错/无警告、点击与输入交互生效、样式标签数量不变（无重复注入）。
- `pnpm size`：当前 gzip 体积（minified ESM，不含 `solid-js`/`@solidjs/web`）：`antd-solid` 根入口约 74.1 kB、`button` 约 27.0 kB、`input` 约 24.9 kB、`typography` 约 24.0 kB、`space` 约 16.6 kB、`flex` 约 16.4 kB、`divider` 约 16.9 kB、`layout` 约 17.7 kB、`grid` 约 18.5 kB、`splitter` 约 28.2 kB、`masonry` 约 19.5 kB、`empty` 约 18.2 kB、`tag` 约 24.6 kB、`badge` 约 19.8 kB、`avatar` 约 18.7 kB、`card` 约 19.9 kB、`descriptions` 约 21.2 kB、`collapse` 约 24.5 kB、`image` 约 26.7 kB、`carousel` 约 19.7 kB、`app` 约 16.1 kB。其中约 16 kB 为共享的 token 派生与 CSS-in-JS 内核基线；Button 增量包含 Wave 运行时与完整变体/交互样式，Splitter/Image 增量包含交互运行时与图标依赖。

## 已知限制（基础设施）

1. **CSS-in-JS 高级特性**：未实现 `cssVar`、`hashPriority`、`Keyframes` 注册、`legacy` 兼容、`@layer` 分组。
2. **SSR 流式分块样式**：仅支持完整收集/阻塞提取；`renderToStream` 需等待流结束后 `extractStyle`。
3. **主题切换性能**：每次主题/ token 变化产生新 hashId 并生成新样式，旧样式保留以支持局部主题共存；样式体积会随切换次数增长（尚未做垃圾回收）。
4. **`Typography` 复制**：依赖 `navigator.clipboard`，不可用时静默失败但仍显示已复制图标。
5. **`App` 反馈组件**：静态句柄为占位实现，不显示提示；依赖它们的业务逻辑需等待 M3。
6. **构建产物位置**：与最初 PLAN 示意中的 `dist/es`、`dist/cjs`、`dist/ssr` 不同，M0 验证后确定为 `dist` + `dist-ssr` 双目录（仅 ESM，无 CJS）。`exports` 条件按 `types` → `browser` → `node` → `import` → `default` 排列。
7. **文档站**：已提供 Solid 2 文档站 `docs/site`（`pnpm docs:dev`，http://localhost:5174），支持 Markdown 渲染、代码高亮、27 个组件的实时示例、主题/语言切换与右侧目录，左侧导航按「指南 / 组件 / 布局 / 数据展示 / 反馈 / 更多」分组；独立文档站部署与搜索尚未配置。

以上差异与进度以代码与测试为准，后续里程碑会回填并更新本页。
