# Typography 排版

文本排版组件，包含 `Typography`（正文 `<article>`）、`Title`、`Text`、`Paragraph`、`Link` 以及便捷子组件 `Typography.Title` / `Typography.Text` / `Typography.Paragraph` / `Typography.Link`。支持语义色、加粗/斜体/下划线/删除线/代码/标记/键盘、单行与多行省略、复制、可编辑。

## 引入

```ts
import { Typography, Title, Text, Paragraph, Link } from 'antd-solid';
// 或按需
import Typography, { Title, Text, Paragraph, Link } from 'antd-solid/typography';
```

## 基础用法

```tsx
import { Typography } from 'antd-solid';

const { Title, Text, Paragraph, Link } = Typography;

<>
  <Title level={1}>一级标题</Title>
  <Title level={3}>三级标题</Title>
  <Paragraph>
    普通段落，包含 <Text strong>加粗</Text>、<Text italic>斜体</Text>、
    <Text underline>下划线</Text>、<Text delete>删除线</Text>、
    <Text code>code</Text>、<Text mark>高亮</Text>、
    <Text keyboard>Ctrl</Text>。
  </Paragraph>
  <Text type="success">成功文本</Text>
  <Text type="warning">警告文本</Text>
  <Text type="danger">错误文本</Text>
  <Text type="secondary">次要文本</Text>
  <Text disabled>禁用文本</Text>
  <Link href="https://example.com" target="_blank">外部链接</Link>
</>
```

## 省略

```tsx
<Text style={{ width: 200 }} ellipsis>
  这是一段很长的单行文本，超出宽度后显示省略号。
</Text>

<Paragraph ellipsis={{ rows: 2 }} style={{ width: 240 }}>
  这是一段很长的多行文本，将限制为两行并显示省略号。多行省略通过
  -webkit-line-clamp 实现，超出的内容会被截断。
</Paragraph>
```

- `ellipsis` 为 `true` 时添加 `.ant-typography-ellipsis`（配合固定宽度使用单行省略）；为 `{ rows }` 时额外添加 `.ant-typography-ellipsis-multiple-line`，并通过内联样式应用 `-webkit-line-clamp`。
- 用户传入的 `style` 会与 clamp 样式合并（支持字符串或对象）。

## 可复制

```tsx
<Paragraph copyable>点击右侧图标复制这段文字。</Paragraph>
<Text copyable={{ text: '要复制的自定义文本' }}>显示文本</Text>
```

- 点击复制按钮调用 `navigator.clipboard.writeText()`；成功后图标切换为 `CheckOutlined` 并保持 2 秒，`aria-label` 与 `title` 使用 locale 的 `Typography.copy` / `Typography.copied`。
- 未传 `copyable.text` 时复制根元素渲染后的 `textContent`（包含子节点文本）。
- 不可用剪贴板（非安全上下文 / SSR）时静默失败，仍切换成功态。

## 可编辑

```tsx
<Paragraph
  editable={{
    maxLength: 100,
    onStart: () => console.log('start'),
    onChange: (text) => console.log('commit:', text),
    onCancel: () => console.log('cancel'),
    onEnd: () => console.log('end'),
  }}
>
  点击右侧编辑图标修改内容
</Paragraph>

<Title level={3} editable={{ editing: true }}>
  初始即为编辑态
</Title>
```

- 点击编辑按钮进入编辑态：渲染 `<textarea>`（`autofocus`，带 `maxlength`），初始值为根元素当前 `textContent`。
- `Enter` 或失焦提交：触发 `onChange(text)`、`onEnd()`；`Esc` 取消：触发 `onCancel()`、`onEnd()`（失焦前按 Esc 后不会再提交）；`Shift+Enter` 换行。
- `editable.editing: true` 仅作为初始编辑态；`disabled` 时编辑按钮禁用。编辑提交不会自动改写子节点内容，请由业务在 `onChange` 中更新受控文本。

## 链接

```tsx
<Link href="https://example.com" target="_blank">新窗口打开</Link>
<Link href="/disabled" disabled>禁用链接</Link>
```

- 渲染 `<a>`；`target="_blank"` 且未显式传 `rel` 时自动设置 `rel="noopener noreferrer"`。
- `disabled` 时移除 `href`、设置 `aria-disabled="true"` 并阻止点击默认行为（元素仍为 `<a>`）。
- 可通过 `component` 覆盖渲染标签（如路由 `<Link>` 组件），此时不自动附加 `href`，由组件自身处理。

## 自定义标签

```tsx
<Typography component="div">作为 div 渲染的正文</Typography>
<Title level={2} component="h6">视觉为 h2，语义为 h6</Title>
```

`component` 可以是标签名字符串或组件/函数；未传时：`Typography` 为 `article`，`Title` 为 `h{level}`，`Text` 为 `span`，`Paragraph` 为 `div`，`Link` 为 `a`。

## API

所有变体共享 `TypographyBaseProps`：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'secondary' \| 'success' \| 'warning' \| 'danger'` | — | 语义色 |
| `strong` / `italic` / `underline` / `delete` / `code` / `mark` / `keyboard` | `boolean` | `false` | 文本样式装饰 |
| `disabled` | `boolean` | `false` | 禁用样式；编辑按钮禁用；链接移除 href |
| `ellipsis` | `boolean \| { rows?: number }` | — | 单行/多行省略 |
| `copyable` | `boolean \| { text?: string }` | — | 可复制 |
| `editable` | `boolean \| EditableConfig` | — | 可编辑 |
| `component` | `string \| ((props: any) => JSX.Element)` | 由变体决定 | 自定义渲染元素 |
| `prefixCls` | `string` | `'ant-typography'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式 |
| `title` / `id` | `string` | — | 原生属性 |
| `children` | `JSX.Element` | — | 内容 |
| `ref` | `(el: HTMLElement) => void` | — | 函数 ref |

`EditableConfig`：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `editing` | `boolean` | 初始编辑态 |
| `maxLength` | `number` | 编辑框最大长度 |
| `onStart` | `() => void` | 进入编辑 |
| `onChange` | `(text: string) => void` | 提交编辑 |
| `onCancel` | `() => void` | 取消编辑 |
| `onEnd` | `() => void` | 编辑结束（提交或取消后均触发） |

变体专属：

| 组件 | 额外属性 | 默认标签 |
| --- | --- | --- |
| `Typography` | — | `article` |
| `Title` | `level?: 1 \| 2 \| 3 \| 4 \| 5`（默认 `1`） | `h{level}` |
| `Text` | — | `span` |
| `Paragraph` | — | `div` |
| `Link` | `href?: string`、`target?: string`、`rel?: string` | `a` |

## 主题与 locale

- 样式基于 alias token：`fontSize`、`fontSizeHeading1-5`、`lineHeight`、`colorText`、`colorTextSecondary`、`colorSuccess`、`colorWarning`、`colorError`、`colorLink`、`colorTextDisabled`、`colorBgContainerDisabled`、`margin`、`marginBottom`、`marginXS`、`paddingXS` 等。
- locale：`Typography.copy`、`Typography.copied`、`Typography.edit`（内置 zh_CN：复制 / 复制成功 / 编辑；en_US：Copy / Copied / Edit）。

## 差异与注意

- 不提供 `className`，使用 `class`；`ref` 为函数 ref，指向根元素。
- 未实现 `ellipsis.expandable`、`ellipsis.tooltip`、`ellipsis.suffix` 等高级省略配置。
- 不自动处理中英文混排间距或复制文本的省略还原。
- 编辑态复制按钮不会显示（仅编辑/复制按钮按需渲染）。
- `Typography` 根组件额外支持 `level` 类型定义，但仅 `Title` 会应用标题类名与标签。
