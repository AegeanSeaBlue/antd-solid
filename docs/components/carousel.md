# Carousel 走马灯

一组轮播的区域。对应 antd v6 的 `Carousel`（自实现 slick 风格结构与样式），支持循环切换、指示点、箭头、自动播放、垂直/fade 模式、基础拖拽与 ref 控制 API。

## 引入

```ts
import { Carousel } from 'antd-solid';
// 或按需
import Carousel from 'antd-solid/carousel';
```

## 基础用法

```tsx
<Carousel dots autoplay>
  <div>Slide 1</div>
  <div>Slide 2</div>
  <div>Slide 3</div>
</Carousel>

<Carousel arrows effect="fade" autoplay={{ dotDuration: true }} autoplaySpeed={4000}>
  <div>Fade 1</div>
  <div>Fade 2</div>
</Carousel>
```

- 每个直接子节点作为一张 slide，渲染在 `.slick-track` 下的 `.slick-slide`（激活项附加 `.slick-active.slick-current`）。
- `effect`：`'scrollx' | 'fade'`；`scrollx` 使用 flex + `translateX`/`translateY` 过渡，`fade` 使用层叠交叉透明度过渡，`speed` 默认 `500ms`。
- `dots` 默认 `true`，可传 `{ className }` 自定义指示点类；`arrows` 默认 `false`，支持 `prevArrow` / `nextArrow` 自定义元素。
- `dotPlacement`（兼容 `dotPosition`）：`'top' | 'bottom' | 'start' | 'end'`，兼容 `'left'` → `'start'`、`'right'` → `'end'`；设置 `vertical` 或 start/end 时启用垂直布局。
- `autoplay` 支持 `boolean` 或 `{ dotDuration?: boolean }`；`dotDuration` 为 `true` 时启用指示点进度动画（通过根样式 CSS 变量 `--dot-duration` 传入 `autoplaySpeed`）；`autoplaySpeed` 默认 `3000ms`。悬停时暂停自动播放，离开恢复。
- `initialSlide` 设置初始索引（RTL 水平模式下自动镜像为 `count - 1 - initialSlide`）；`rtl` 可显式覆盖 `ConfigProvider.direction`。
- 切换会先调用 `beforeChange(current, next)`，返回 `false` 可取消；动画结束后触发 `afterChange(next)`（`speed<=0` 时同步触发）。
- `draggable` 开启基础指针拖动（阈值 40px），`waitForAnimate` 动画中忽略切换请求。
- `beforeChange` / `afterChange`、初始索引与 `ref` 方法均由信号驱动；客户端 `onSettled` 启动/清理自动播放与动画定时器，SSR 只输出初始状态。

## Ref 控制

```tsx
let carousel: { goTo: (i: number, dontAnimate?: boolean) => void; next: () => void; prev: () => void; autoPlay: (play?: boolean) => void; pause: () => void } | undefined;

<Carousel
  ref={(api) => (carousel = api)}
  dots={false}
>
  <div>1</div>
  <div>2</div>
</Carousel>

<button onClick={() => carousel?.prev()}>Prev</button>
<button onClick={() => carousel?.next()}>Next</button>
<button onClick={() => carousel?.goTo(0, true)}>First (no animate)</button>
```

`ref` 获得 `{ goTo(slide, dontAnimate?), next(), prev(), autoPlay(play?), pause(), nativeElement }`。

## Carousel API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `dots` | `boolean \| { className?: string }` | `true` | 是否显示指示点 |
| `arrows` | `boolean` | `false` | 是否显示左右/上下箭头 |
| `prevArrow` / `nextArrow` | `JSX.Element` | — | 自定义箭头元素 |
| `dotPlacement` / `dotPosition` | `'top' \| 'bottom' \| 'start' \| 'end' \| 'left' \| 'right'` | `'bottom'` | 指示点位置 |
| `vertical` | `boolean` | 由指示点位置推断 | 垂直轮播 |
| `autoplay` | `boolean \| { dotDuration?: boolean }` | `false` | 自动播放 |
| `autoplaySpeed` | `number` | `3000` | 自动播放间隔（ms） |
| `initialSlide` | `number` | `0` | 初始 slide 索引 |
| `effect` | `'scrollx' \| 'fade'` | `'scrollx'` | 切换效果 |
| `speed` | `number` | `500` | 动画时长（ms） |
| `rtl` | `boolean` | 继承 ConfigProvider | 水平 RTL 方向 |
| `draggable` | `boolean` | `false` | 基础指针拖动 |
| `waitForAnimate` | `boolean` | `false` | 动画中忽略切换 |
| `beforeChange` | `(current: number, next: number) => boolean \| void` | — | 切换前回调，返回 `false` 取消 |
| `afterChange` | `(current: number) => void` | — | 切换完成回调 |
| `prefixCls` / `class` / `rootClassName` / `style` / `id` | — | — | 根元素属性 |
| `ref` | `(api: CarouselRef) => void` | — | 控制 API |

## 主题与样式

`carouselStyle`、`DotDuration`、`prepareCarouselToken` 从 `antd-solid/carousel` 导出，复刻 antd v6 / slick 样式：箭头虚线与定位、指示点尺寸/间距/激活宽度、进度动画 `@keyframes`（横向与垂直）、垂直与 RTL 规则；组件 token 包含 `arrowSize`、`arrowOffset`、`dotWidth`、`dotHeight`、`dotGap`、`dotOffset`、`dotWidthActive`。

## 差异与注意

- 当前为按 antd 交互重写的轻量实现，不是完整 `@ant-design/react-slick`：不支持 `slidesToShow` / `slidesToScroll` / `responsive` / `adaptiveHeight` / `variableWidth` / `centerMode` / `asNavFor` 等高级 slick 配置，这些字段即使传入也不会生效。
- 未实现触摸多点手势、无限克隆 slide 的无缝衔接（通过索引取模循环）；`speed` 较大时切换仍立即更新类名与 `beforeChange`/`afterChange` 语义（`afterChange` 按 timer 延后触发）。
- `fade` 模式通过 grid 层叠实现，无需额外定位容器。
