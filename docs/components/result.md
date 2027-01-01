# Result 结果

处理结果反馈。对应 antd v6 `Result`：内置 `success` / `error` / `info` / `warning` 图标与 `403` / `404` / `500` 内联 SVG 插画，支持标题、副标题、额外操作、内容区与语义化样式。

## 引入

```ts
import { Result } from 'antd-solid';
// 或按需
import Result from 'antd-solid/result';
```

## 基础状态

```tsx
<Result status="success" title="Successfully Purchased Cloud Server" subTitle="Order number: 2017182818828182881" />
<Result status="error" title="Submission Failed" subTitle="请检查网络后重试" />
<Result status="info" title="Your operation has been executed" />
<Result status="warning" title="There are some problems with your operation." />
```

- `status` 默认 `'info'`；普通状态图标：`success` → `CheckCircleFilled`、`error` → `CloseCircleFilled`、`info` → `ExclamationCircleFilled`、`warning` → `WarningFilled`。
- `title`、`subTitle` 均支持任意 JSX；为空/`false` 时不渲染对应节点。
- 根节点附加 `.ant-result-{status}`，RTL 添加 `.ant-result-rtl`。

## 异常状态与插画

```tsx
<Result status="403" title="403" subTitle="抱歉，你没有权限访问此页面。" />
<Result status="404" title="404" subTitle="抱歉，你访问的页面不存在。" />
<Result status="500" title="500" subTitle="抱歉，服务器出错了。" />

<Result status="404" />
<Result status="403" icon={<img src="/custom.svg" alt="403" />} />
```

- `status` 支持 `'403' | '404' | '500'`（数字或字符串均可）。
- 异常状态使用内置内联 SVG 插画（`NoFound`、`Unauthorized`、`ServerError`），并按主题 token 自动着色。
- 插画可通过静态成员复用或替换：
  - `Result.PRESENTED_IMAGE_403`
  - `Result.PRESENTED_IMAGE_404`
  - `Result.PRESENTED_IMAGE_500`
- 异常状态同样支持 `icon` 覆盖默认插画。

## 自定义图标与隐藏图标

```tsx
<Result status="success" icon={<span style={{ 'font-size': '48px' }}>🎉</span>} title="完成" />
<Result status="info" icon={null} title="不显示图标" />
<Result status="warning" icon={false} title="同样不显示图标" />
```

- `icon` 为普通节点时替换默认图标/插画；`null` 或 `false` 隐藏图标区域内容。

## 额外操作与内容区

```tsx
<Result
  status="success"
  title="购买成功"
  subTitle="订单号：2017182818828182881，预计 10 分钟内送达"
  extra={[
    <button type="button">返回首页</button>,
    <button type="button">查看订单</button>,
  ]}
>
  <div>这里是附加内容区（children），渲染在带背景的 `.ant-result-body` 中。</div>
</Result>
```

- `extra` 渲染在 `.ant-result-extra` 操作区，子元素之间自动保持间距。
- `children` 渲染为带背景的 `.ant-result-body` 内容区；为空时不渲染。
- 也支持 `title` / `subTitle` 中放复杂内容。

## 语义化插槽与样式

```tsx
<Result
  status="error"
  title="失败"
  subTitle="请稍后再试"
  classNames={({ props }) => ({
    root: 'my-result',
    icon: 'my-icon',
    title: 'my-title',
    subTitle: 'my-sub-title',
    body: 'my-body',
    extra: 'my-extra',
  })}
  styles={{
    root: { padding: '16px' },
    title: { 'font-size': '20px' },
    body: { background: 'transparent' },
  }}
/>
```

- `classNames` / `styles` 支持对象或函数 `({ props }) => 对象`。
- 可用插槽：`root`、`icon`、`title`、`subTitle`、`body`、`extra`。

## 主题、无障碍与 SSR

- 语义图标颜色使用主题状态色（`colorSuccess`、`colorError`、`colorInfo`、`colorWarning`）；异常插画颜色由派生 token 生成。
- 可传 `aria-label` / `aria-labelledby` 标注结果区域；支持 `ref` 获取根 DOM。
- 样式导出：`resultStyle`、`prepareResultToken`，以及 `IconMap`、`ExceptionMap`。
- 支持暗色/紧凑主题、RTL 与 SSR 样式提取。

## Result API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `status` | `'success' \| 'error' \| 'info' \| 'warning' \| '403' \| '404' \| '500' \| 403 \| 404 \| 500` | `'info'` | 结果状态 |
| `title` | `JSX.Element` | — | 标题 |
| `subTitle` | `JSX.Element` | — | 副标题 |
| `icon` | `JSX.Element \| null \| false` | 状态图标/插画 | 自定义图标；`null`/`false` 隐藏 |
| `extra` | `JSX.Element` | — | 额外操作区 |
| `children` | `JSX.Element` | — | 内容区（带背景容器） |
| `classNames` / `styles` | 对象或函数 | — | 语义化插槽 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根节点与自定义前缀 |
| `aria-label` / `aria-labelledby` | `string` | — | 无障碍标签 |
| `ref` | `(el: HTMLElement) => void` | — | 获取根 DOM |

### 静态成员

| 成员 | 说明 |
| --- | --- |
| `Result.PRESENTED_IMAGE_403` | 403 插画组件 |
| `Result.PRESENTED_IMAGE_404` | 404 插画组件 |
| `Result.PRESENTED_IMAGE_500` | 500 插画组件 |
