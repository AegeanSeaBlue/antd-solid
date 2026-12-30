# Input 输入框

输入框用于接收用户输入。支持受控/非受控、前置/后置标签、前缀/后缀图标、清除、字数统计、状态与变体，并提供 `TextArea` 多行输入。`onChange` 是语义化回调：`(value: string, event?) => void`；原生 DOM `input` 事件请用 `onInput`。

## 引入

```ts
import { Input, TextArea } from 'antd-solid';
// 或按需
import Input, { TextArea } from 'antd-solid/input';
```

## 基础用法

```tsx
import { createSignal } from 'solid-js';
import { Input } from 'antd-solid';

function Basic() {
  const [value, setValue] = createSignal('');
  return (
    <>
      <Input placeholder="请输入" />
      <Input
        value={value()}
        onChange={(next) => setValue(next)}
        placeholder="受控输入"
      />
      <p>当前值：{value()}</p>
    </>
  );
}
```

## 带图标、清除与字数

```tsx
import { SearchOutlined, UserOutlined } from '@antd-solid/icons';
import { Input } from 'antd-solid';

<Input prefix={<UserOutlined />} placeholder="用户名" />

<Input
  allowClear
  defaultValue="可清空内容"
  onChange={(value) => console.log(value)}
/>

<Input
  showCount
  maxLength={10}
  placeholder="最多 10 个字"
  suffix={<SearchOutlined />}
/>

<Input prefix={<SearchOutlined />} suffix=".com" placeholder="域名" />
```

- `allowClear`：非空且未 disabled/readOnly 时显示清除按钮，点击清空并触发 `onChange('')`；`aria-label` 读取 locale 的 `Input.clear`（中文「清除」、英文 `Clear`）。
- `showCount`：显示当前长度；配合 `maxLength` 显示 `length / maxLength`。
- `prefix` / `suffix`：渲染在包裹层内，点击包裹层空白处会聚焦内部 `<input>`。
- 传入 `prefix`、`suffix`、`allowClear` 或 `showCount` 时，组件渲染为 `.ant-input-affix-wrapper` 包裹原生 `<input>`；`ref` 仍指向内部 `<input>`。

## 前置/后置标签

```tsx
<Input addonBefore="http://" addonAfter=".com" defaultValue="mysite" />
<Input addonBefore="￥" addonAfter="元" placeholder="金额" />
```

存在 `addonBefore` / `addonAfter` 时渲染 `.ant-input-group-wrapper` > `.ant-input-group`，可与 prefix/suffix/allowClear/showCount 组合。

## 尺寸、状态与变体

```tsx
<Input size="large" placeholder="large" />
<Input size="small" placeholder="small" />
<Input status="error" placeholder="错误状态" />
<Input status="warning" placeholder="警告状态" />
<Input variant="filled" placeholder="filled" />
<Input variant="borderless" placeholder="borderless" />
<Input variant="underlined" placeholder="underlined" />
```

- `size`：`large | middle | small`；未传时使用 `ConfigProvider.componentSize`，再回退 `middle`。
- `status`：`error | warning`；`error` 额外设置 `aria-invalid="true"`。
- `variant`：`outlined`（默认）| `borderless` | `filled` | `underlined`。

## 事件

```tsx
<Input
  onInput={(event) => console.log('native input:', event.currentTarget.value)}
  onChange={(value, event) => console.log('change:', value, event)}
  onPressEnter={(event) => console.log('enter:', event)}
  onKeyDown={(event) => console.log(event.key)}
  onFocus={(event) => console.log('focus')}
  onBlur={(event) => console.log('blur')}
/>
```

- `onInput`：原生 `InputEvent`；先触发 `onInput`，随后更新内部状态并调用 `onChange`。
- `onPressEnter`：按下 Enter 时在 `onKeyDown` 之后触发。
- 简单输入框直接渲染 `<input>`；有包裹层时根元素为 `<span>`，`class`/`style` 应用到包裹层。

## Input API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | — | 受控值（内部转为字符串） |
| `defaultValue` | `string \| number` | — | 非受控初始值 |
| `onChange` | `(value: string, event?: Event) => void` | — | 值变化（输入或清除） |
| `onInput` | `(event: InputEvent) => void` | — | 原生 input 事件 |
| `onPressEnter` | `(event: KeyboardEvent) => void` | — | 回车事件 |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | 键盘按下 |
| `onFocus` / `onBlur` | `(event: FocusEvent) => void` | — | 聚焦 / 失焦 |
| `placeholder` | `string` | — | 占位文本 |
| `disabled` | `boolean` | `false` | 禁用 |
| `readOnly` | `boolean` | `false` | 只读 |
| `allowClear` | `boolean` | `false` | 可清除 |
| `prefix` | `JSX.Element` | — | 前缀 |
| `suffix` | `JSX.Element` | — | 后缀 |
| `addonBefore` / `addonAfter` | `JSX.Element` | — | 前置/后置标签 |
| `size` | `'large' \| 'middle' \| 'small'` | `componentSize` / `'middle'` | 尺寸 |
| `status` | `'error' \| 'warning'` | — | 校验状态 |
| `variant` | `'outlined' \| 'borderless' \| 'filled' \| 'underlined'` | `'outlined'` | 变体 |
| `type` | `string` | `'text'` | 原生 input type |
| `id` / `name` | `string` | — | 原生属性 |
| `autocomplete` | `string` | — | 原生 autocomplete（Solid 小写属性名） |
| `maxLength` / `minLength` | `number` | — | 原生长度限制 |
| `showCount` | `boolean` | `false` | 显示字数统计 |
| `ariaLabel` | `string` | — | `aria-label` |
| `prefixCls` | `string` | `'ant-input'` | 自定义前缀 |
| `class` | `string` | — | 类名 |
| `style` | `CSSProperties \| string` | — | 内联样式 |
| `ref` | `(el: HTMLInputElement) => void` | — | 函数 ref（指向原生 input） |

## TextArea

```tsx
import { createSignal } from 'solid-js';
import { TextArea } from 'antd-solid/input';

function Demo() {
  const [text, setText] = createSignal('');
  return (
    <TextArea
      rows={4}
      value={text()}
      onChange={(value) => setText(value)}
      showCount
      maxLength={200}
      autoSize
      placeholder="多行输入"
    />
  );
}
```

- `rows` 默认 `2`；`showCount` 显示字数/上限；`maxLength` 透传原生 `maxlength`。
- `autoSize`：为 `true` 或对象时输入后按 `scrollHeight` 自动调整高度；`{ minRows, maxRows }` 仅保留类型，不限制实际行数。
- `onChange(value, event)`、`onInput(event)` 语义与 `Input` 一致。
- `TextArea` 总是渲染 `.ant-input-affix-wrapper.ant-input-textarea-affix-wrapper` 包裹 `<textarea>` 与计数后缀；`ref` 指向 `<textarea>`。

### TextArea API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `string \| number` | — | 受控 / 非受控值 |
| `onChange` | `(value: string, event?: Event) => void` | — | 值变化 |
| `onInput` | `(event: InputEvent) => void` | — | 原生 input 事件 |
| `placeholder` | `string` | — | 占位文本 |
| `disabled` / `readOnly` | `boolean` | `false` | 禁用 / 只读 |
| `rows` | `number` | `2` | 默认行数 |
| `maxLength` | `number` | — | 最大长度 |
| `showCount` | `boolean` | `false` | 显示字数统计 |
| `autoSize` | `boolean \| { minRows?: number; maxRows?: number }` | `false` | 自适应高度 |
| `prefixCls` | `string` | `'ant-input'` | 前缀 |
| `prefix` | `JSX.Element` | — | 类型保留，当前不渲染 |
| `class` / `style` | `string` / `CSSProperties \| string` | — | 根包裹层类名与样式 |
| `ref` | `(el: HTMLTextAreaElement) => void` | — | 函数 ref |

## 主题与 locale

- 组件 token / alias token：`paddingInline`、`paddingInlineSM`、`paddingInlineLG`、`controlHeight*`、`colorBgContainer`、`colorBorder`、`colorPrimary`、`colorError*`、`colorWarning*`、`colorText*`、`colorBgContainerDisabled`、`borderRadius*`、`lineWidth*`、`fontSize*` 等。
- 可用 `theme={{ components: { Input: { paddingInline: 14 } } }}` 覆盖。
- locale：`Input.clear` 用于清除按钮 `aria-label`。

## 差异与注意

- 不提供 `className`，使用 `class`。
- 不提供 `Input.Search`、`Input.Password`、`Input.OTP`、`Input.Number`；可用 `prefix`/`suffix` 与 `type` 自行组合。
- `status="error"` 仅施加样式与 `aria-invalid`，不校验输入内容。
- `style` 对象需使用 Solid 2 的 kebab-case 键（如 `{ 'margin-top': '8px' }`）或字符串。
