import gettingStarted from '../../getting-started.md?raw';
import theme from '../../theme.md?raw';
import i18n from '../../i18n.md?raw';
import cssinjs from '../../cssinjs.md?raw';
import ssr from '../../ssr.md?raw';
import compatibility from '../../compatibility.md?raw';
import migration from '../../migration.md?raw';
import button from '../../components/button.md?raw';
import input from '../../components/input.md?raw';
import typography from '../../components/typography.md?raw';
import space from '../../components/space.md?raw';
import flex from '../../components/flex.md?raw';
import divider from '../../components/divider.md?raw';
import grid from '../../components/grid.md?raw';
import layout from '../../components/layout.md?raw';
import splitter from '../../components/splitter.md?raw';
import masonry from '../../components/masonry.md?raw';
import avatar from '../../components/avatar.md?raw';
import badge from '../../components/badge.md?raw';
import card from '../../components/card.md?raw';
import carousel from '../../components/carousel.md?raw';
import collapse from '../../components/collapse.md?raw';
import descriptions from '../../components/descriptions.md?raw';
import empty from '../../components/empty.md?raw';
import image from '../../components/image.md?raw';
import tag from '../../components/tag.md?raw';
import alert from '../../components/alert.md?raw';
import progress from '../../components/progress.md?raw';
import result from '../../components/result.md?raw';
import skeleton from '../../components/skeleton.md?raw';
import spin from '../../components/spin.md?raw';
import watermark from '../../components/watermark.md?raw';
import app from '../../components/app.md?raw';
import configProvider from '../../components/config-provider.md?raw';
import plan from '../../../PLAN.md?raw';

export interface DocEntry {
  slug: string;
  title: string;
  group: '指南' | '组件' | '布局' | '数据展示' | '反馈' | '更多';
  navLabel: string;
  badge?: string;
  content: string;
}

export const DOCS: DocEntry[] = [
  {
    slug: 'getting-started',
    title: '快速上手',
    navLabel: '快速上手',
    group: '指南',
    content: gettingStarted,
  },
  {
    slug: 'theme',
    title: '主题与 Token',
    navLabel: '主题与 Token',
    group: '指南',
    content: theme,
  },
  {
    slug: 'i18n',
    title: '国际化',
    navLabel: '国际化',
    group: '指南',
    content: i18n,
  },
  {
    slug: 'cssinjs',
    title: 'CSS-in-JS 内核',
    navLabel: 'CSS-in-JS 内核',
    group: '指南',
    content: cssinjs,
  },
  {
    slug: 'ssr',
    title: 'SSR 与 Hydration',
    navLabel: 'SSR 与 Hydration',
    group: '指南',
    content: ssr,
  },
  {
    slug: 'compatibility',
    title: '兼容性与已知差异',
    navLabel: '兼容性与差异',
    group: '指南',
    content: compatibility,
  },
  {
    slug: 'migration',
    title: '从 antd / React 迁移',
    navLabel: '从 antd 迁移',
    group: '指南',
    content: migration,
  },
  {
    slug: 'components/button',
    title: 'Button 按钮',
    navLabel: 'Button 按钮',
    group: '组件',
    badge: '已实现',
    content: button,
  },
  {
    slug: 'components/input',
    title: 'Input 输入框',
    navLabel: 'Input 输入框',
    group: '组件',
    badge: '已实现',
    content: input,
  },
  {
    slug: 'components/typography',
    title: 'Typography 排版',
    navLabel: 'Typography 排版',
    group: '组件',
    badge: '已实现',
    content: typography,
  },
  {
    slug: 'components/divider',
    title: 'Divider 分割线',
    navLabel: 'Divider 分割线',
    group: '布局',
    badge: '已实现',
    content: divider,
  },
  {
    slug: 'components/flex',
    title: 'Flex 弹性布局',
    navLabel: 'Flex 弹性布局',
    group: '布局',
    badge: '已实现',
    content: flex,
  },
  {
    slug: 'components/grid',
    title: 'Grid 栅格',
    navLabel: 'Grid 栅格',
    group: '布局',
    badge: '已实现',
    content: grid,
  },
  {
    slug: 'components/layout',
    title: 'Layout 布局',
    navLabel: 'Layout 布局',
    group: '布局',
    badge: '已实现',
    content: layout,
  },
  {
    slug: 'components/masonry',
    title: 'Masonry 瀑布流',
    navLabel: 'Masonry 瀑布流',
    group: '布局',
    badge: '已实现',
    content: masonry,
  },
  {
    slug: 'components/space',
    title: 'Space 间距',
    navLabel: 'Space 间距',
    group: '布局',
    badge: '已实现',
    content: space,
  },
  {
    slug: 'components/splitter',
    title: 'Splitter 分隔面板',
    navLabel: 'Splitter 分隔面板',
    group: '布局',
    badge: '已实现',
    content: splitter,
  },
  {
    slug: 'components/avatar',
    title: 'Avatar 头像',
    navLabel: 'Avatar 头像',
    group: '数据展示',
    badge: '已实现',
    content: avatar,
  },
  {
    slug: 'components/badge',
    title: 'Badge 徽标数',
    navLabel: 'Badge 徽标数',
    group: '数据展示',
    badge: '已实现',
    content: badge,
  },
  {
    slug: 'components/card',
    title: 'Card 卡片',
    navLabel: 'Card 卡片',
    group: '数据展示',
    badge: '已实现',
    content: card,
  },
  {
    slug: 'components/carousel',
    title: 'Carousel 走马灯',
    navLabel: 'Carousel 走马灯',
    group: '数据展示',
    badge: '已实现',
    content: carousel,
  },
  {
    slug: 'components/collapse',
    title: 'Collapse 折叠面板',
    navLabel: 'Collapse 折叠面板',
    group: '数据展示',
    badge: '已实现',
    content: collapse,
  },
  {
    slug: 'components/descriptions',
    title: 'Descriptions 描述列表',
    navLabel: 'Descriptions 描述列表',
    group: '数据展示',
    badge: '已实现',
    content: descriptions,
  },
  {
    slug: 'components/empty',
    title: 'Empty 空状态',
    navLabel: 'Empty 空状态',
    group: '数据展示',
    badge: '已实现',
    content: empty,
  },
  {
    slug: 'components/image',
    title: 'Image 图片',
    navLabel: 'Image 图片',
    group: '数据展示',
    badge: '已实现',
    content: image,
  },
  {
    slug: 'components/tag',
    title: 'Tag 标签',
    navLabel: 'Tag 标签',
    group: '数据展示',
    badge: '已实现',
    content: tag,
  },
  {
    slug: 'components/alert',
    title: 'Alert 警告提示',
    navLabel: 'Alert 警告提示',
    group: '反馈',
    badge: '已实现',
    content: alert,
  },
  {
    slug: 'components/progress',
    title: 'Progress 进度条',
    navLabel: 'Progress 进度条',
    group: '反馈',
    badge: '已实现',
    content: progress,
  },
  {
    slug: 'components/result',
    title: 'Result 结果',
    navLabel: 'Result 结果',
    group: '反馈',
    badge: '已实现',
    content: result,
  },
  {
    slug: 'components/skeleton',
    title: 'Skeleton 骨架屏',
    navLabel: 'Skeleton 骨架屏',
    group: '反馈',
    badge: '已实现',
    content: skeleton,
  },
  {
    slug: 'components/spin',
    title: 'Spin 加载中',
    navLabel: 'Spin 加载中',
    group: '反馈',
    badge: '已实现',
    content: spin,
  },
  {
    slug: 'components/watermark',
    title: 'Watermark 水印',
    navLabel: 'Watermark 水印',
    group: '反馈',
    badge: '已实现',
    content: watermark,
  },
  {
    slug: 'components/app',
    title: 'App 包裹组件',
    navLabel: 'App 包裹组件',
    group: '组件',
    badge: '占位',
    content: app,
  },
  {
    slug: 'components/config-provider',
    title: 'ConfigProvider 全局配置',
    navLabel: 'ConfigProvider',
    group: '组件',
    badge: '已实现',
    content: configProvider,
  },
  {
    slug: 'plan',
    title: '设计与进度',
    navLabel: '设计与进度 PLAN',
    group: '更多',
    content: plan,
  },
];

export const DOC_MAP: Record<string, DocEntry> = Object.fromEntries(
  DOCS.map((doc) => [doc.slug, doc]),
);

export const NAV_GROUPS: Array<{ label: DocEntry['group']; items: DocEntry[] }> = [
  { label: '指南', items: DOCS.filter((doc) => doc.group === '指南') },
  { label: '组件', items: DOCS.filter((doc) => doc.group === '组件') },
  { label: '布局', items: DOCS.filter((doc) => doc.group === '布局') },
  { label: '数据展示', items: DOCS.filter((doc) => doc.group === '数据展示') },
  { label: '反馈', items: DOCS.filter((doc) => doc.group === '反馈') },
  { label: '更多', items: DOCS.filter((doc) => doc.group === '更多') },
];

export function getDoc(slug: string): DocEntry | undefined {
  return DOC_MAP[slug];
}
