# 从 antd / React 迁移到 antd-solid

antd-solid 保持 antd 的组件语义与样式 token 体系，但 API 形态完全遵循 Solid 2，不提供 React 兼容层。下面按常见写法给出对照。

## 1. 挂载与根节点

```tsx
// antd / React
import { createRoot } from 'react-dom/client';
import App from './App';
createRoot(document.getElementById('root')!).render(<App />);

// antd-solid
import { render } from '@solidjs/web';
import App from './App';
render(() => <App />, document.getElementById('root')!);
```

SSR 时客户端使用 `hydrate`，并确保页面包含 `generateHydrationScript()` 的输出，见 [ssr.md](./ssr.md)。

## 2. 状态与响应式

| antd / React | antd-solid / Solid 2 |
| --- | --- |
| `const [v, setV] = useState('')` | `const [v, setV] = createSignal('')` |
| 读取 `v` | 调用 `v()`（传值：`value={v()}`，事件：`onChange={(next) => setV(next)}`） |
| `useMemo(() => a + b, [a, b])` | `createMemo(() => a() + b())`（自动追踪依赖） |
| `useEffect(() => { ... }, [])` | `onSettled(() => { ...; return cleanup })` 或 `createEffect(() => x(), (x) => { ...; return cleanup })` |
| `React.Children.map(...)` | `const resolved = children(() => props.children); resolved.toArray()` |
| 条件渲染 `cond && <X />` | `<Show when={cond()} fallback={...}><X /></Show>` 或 `{cond() && <X />}` |
| 列表 `arr.map(...)` | `<For each={arr()}>{(item, index) => ...}</For>` |

Solid 2 中组件函数只执行一次，props 不是访问器（直接通过 `props.value` 读取以保持响应性，**不要解构 props**）。signal 写入在微任务 flush 后生效，同栈同步读取仍是旧值；测试中需要 `flush()`。

## 3. 组件属性差异

```tsx
// antd / React
<Button className="my-btn" style={{ marginTop: 8 }} ref={btnRef}>
  文本
</Button>
<Input className="my-input" onChange={(e) => setValue(e.target.value)} />

// antd-solid
<Button class="my-btn" style={{ 'margin-top': '8px' }} ref={(el) => { btnRef = el; }}>
  文本
</Button>
<Input class="my-input" onChange={(value, event) => setValue(value)} />
```

逐项说明：

- **`className` → `class`**：不提供 `className` 别名。`class` 支持字符串、数组、对象（Solid 原生）。
- **`style`**：支持 CSS 字符串或对象；Solid 2 的 `JSX.CSSProperties` 类型要求 kebab-case 键（`'margin-top'`、`'max-width'`），直接传字符串也可以。部分组件内部合并样式时也同时支持两种形式。
- **ref**：使用函数 ref，不需要 `forwardRef`；`ref={(el) => ...}`。
- **children 类型**：`JSX.Element`，不使用 `ReactNode`。
- **事件**：使用原生 DOM 事件（`onClick={(event: MouseEvent) => ...}`）。
- **`Input` 的 `onChange`**：语义化回调 `(value: string, event?: Event) => void`，不是原生 `Event`；需要原生的输入事件请用 `onInput={(event) => ...}`。
- **`value` / `defaultValue`**：语义与 antd 一致（受控需自己更新 signal；非受控传 `defaultValue`）。`Input` 的受控值支持 `string | number`，内部统一转为字符串。
- **大小**：部分组件支持 `size`（Button/Input）；也可通过 `ConfigProvider componentSize` 统一设置。

## 4. 主题与 ConfigProvider

```tsx
// antd / React（示意）
<ConfigProvider
  theme={{
    algorithm: 'dark', // antd 支持字符串或 theme.darkAlgorithm
    token: { colorPrimary: '#1677ff', borderRadius: 8 },
    components: { Button: { fontWeight: 600 } },
  }}
  locale={zhCN}
>
  <App>
    <MyPage />
  </App>
</ConfigProvider>

// antd-solid
import { createSignal } from 'solid-js';
import { App, ConfigProvider, darkAlgorithm, defaultAlgorithm } from 'antd-solid';
import zhCN from 'antd-solid/locale/zh_CN';

const [dark, setDark] = createSignal(false);

<ConfigProvider
  theme={{
    algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
    token: { colorPrimary: '#1677ff', borderRadius: 8 },
    components: { Button: { fontWeight: 600 } },
  }}
  locale={zhCN}
>
  <App>
    <MyPage />
  </App>
</ConfigProvider>;
```

差异：

- 主题算法必须传函数（`darkAlgorithm`、`compactAlgorithm`、`defaultAlgorithm` 或它们的数组），不支持字符串 `'dark'`。
- 读取 token 使用 `useToken()`（返回访问器，调用 `token()`）；读取配置使用 `useConfig()`。
- 嵌套 `ConfigProvider` 默认合并父级 token/algorithm/components，可用 `theme={{ inherit: false }}` 重置。
- 样式缓存与前缀：可使用 `StyleProvider`（`@antd-solid/cssinjs` 或主包 re-export）注入 `cache`/`nonce`/`container`。

## 5. 反馈组件（App / message / notification / modal）

```tsx
import { App, useApp } from 'antd-solid';

function Page() {
  const { message } = useApp(); // 必须在 <App> 子树内
  return <button onClick={() => message.success('保存成功')}>保存</button>;
}

<App>
  <Page />
</App>;
```

> 当前版本的 `message`/`notification`/`modal` 是安全占位句柄（返回 `{ key, destroy, then }`），不会显示 UI；浮层组件计划在 M3 实现。静态 `message.success(...)` 函数式 API 亦尚未提供。

## 6. CSS-in-JS 样式

- 不再使用 `@ant-design/cssinjs`（其 peer 依赖 React），改用 `@antd-solid/cssinjs`（主包也导出常用 API）。
- 类名哈希为 `css-<hash>`，选择器使用 `:where(.css-xxx)`；主题切换时 hash 更新。
- 自定义组件样式可使用 `useStyleRegister`（见 [cssinjs.md](./cssinjs.md)）；`@ant-design/cssinjs` 的高级选项（`cssVar`、`hashPriority` 等）现状见 [compatibility.md](./compatibility.md)。

## 7. 组件级用法对照

### Space

```tsx
// antd-solid：children 为普通 JSX，Solid 的 children() 会自动展开数组
<Space direction="vertical" size="middle" split="|">
  <span>A</span>
  <span>B</span>
</Space>
```

### Layout / Sider

```tsx
import { Layout, Header, Content, Footer, Sider } from 'antd-solid';

<Layout>
  <Sider collapsible defaultCollapsed={false} onCollapse={(collapsed, type) => console.log(collapsed, type)}>
    Sider
  </Sider>
  <Layout>
    <Header>Header</Header>
    <Content>Content</Content>
    <Footer>Footer</Footer>
  </Layout>
</Layout>;
```

`Layout` 仍自动识别 Sider 并添加 `ant-layout-has-sider`（Context + CSS `:has` 双保险）。

### Typography

```tsx
import { Typography } from 'antd-solid';
const { Title, Text, Paragraph, Link } = Typography;

<Typography>
  <Title level={3}>标题</Title>
  <Text strong type="success">成功文本</Text>
  <Paragraph ellipsis={{ rows: 2 }} copyable editable={{ maxLength: 100, onChange: (text) => save(text) }}>
    可复制、可编辑的段落
  </Paragraph>
  <Link href="/docs" target="_blank">文档</Link>
</Typography>;
```

## 8. 从 React 生态迁移的注意事项

- 不要安装/引入 `@ant-design/cssinjs`、`rc-*`、`react`、`react-dom`；它们带有 React 运行时依赖。
- 不要使用 `useState`/`useEffect`/`useMemo`/`React.memo` 等 React API；Solid 组件本身无需 memo，组件函数只执行一次。
- 不要解构 `props`（`const { value } = props` 会丢失响应性）；需要转发时用 `merge` / `omit` 或显式 getter。
- `for` 循环渲染列表优先用 `<For>` / `<Index>` 而不是数组 `.map`（减少不必要的 DOM 重建）；如确需数组表达式，Solid 也能渲染，但注意 key 语义。
- 在测试中调用 signal setter 后使用 `flush()`（Solid 2 写后读异步 flush），事件派发使用 `@solidjs/testing-library` 的 `fireEvent`。
- Solid 2 的 `createEffect` 是两参数形式 `createEffect(trackFn, applyFn)`，不是 React 的 deps 数组写法；其清理函数由 apply 返回。

## 9. 迁移检查清单

- [ ] 所有 `className` 改为 `class`，style 对象键改为 kebab-case（或使用字符串）
- [ ] `ref={refObj}` 改为 `ref={(el) => ...}`
- [ ] React hooks 改为 Solid signals/memos/Show/For
- [ ] `Input` 的 `onChange` 按新签名 `(value, event)` 处理，或改用 `onInput`
- [ ] 主题算法改为函数形式（`darkAlgorithm` 等）
- [ ] 入口改用 `render` / `hydrate`，SSR 页面加入 `generateHydrationScript()` 与 `extractStyle(cache)`
- [ ] `useApp` 调用放在 `<App>` 内，且暂时不要依赖真实 message/modal 浮层
- [ ] 使用子路径引入时确认 `antd-solid/xxx` 映射与 `exports` 条件解析正常
