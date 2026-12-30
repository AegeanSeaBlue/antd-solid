import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
} from 'solid-js';
import {
  ConfigProvider,
  darkAlgorithm,
  defaultAlgorithm,
  enUS,
  zhCN,
} from 'antd-solid';
import { NAV_GROUPS, getDoc } from './docs';
import { renderMarkdownDoc } from './markdown';
import { getDemos } from './demos';
import { DemoCard } from './ui';
import { HomePage } from './home';

function readRoute(): string {
  if (typeof window === 'undefined') return '';
  const raw = window.location.hash.replace(/^#\/?/, '');
  return raw.replace(/\/+$/, '');
}

export default function DocsApp() {
  const [route, setRoute] = createSignal(readRoute());
  const [dark, setDark] = createSignal(false);
  const [localeCode, setLocaleCode] = createSignal<'zh' | 'en'>('zh');
  const [sidebarOpen, setSidebarOpen] = createSignal(false);

  const copyTimers = new Set<ReturnType<typeof setTimeout>>();

  onSettled(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      setSidebarOpen(false);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      copyTimers.forEach((timer) => clearTimeout(timer));
      copyTimers.clear();
    };
  });

  const doc = createMemo(() => getDoc(route()));

  const rendered = createMemo(() => {
    const current = doc();
    if (!current) return null;
    return renderMarkdownDoc(current.content, current.slug, current.title);
  });

  const demos = createMemo(() => getDemos(route()));

  const tocItems = createMemo(() => {
    const result = rendered();
    if (!result) return [];
    const items = result.toc;
    return items;
  });

  createEffect(
    () => {
      const current = doc();
      if (!current) return 'antd-solid · Solid 2 版 Ant Design';
      const title = rendered()?.title ?? current.title;
      return `${title} · antd-solid`;
    },
    (title) => {
      document.title = title;
    },
  );

  const handleLayoutClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const anchor = target.closest<HTMLElement>('[data-anchor]');
    if (anchor) {
      event.preventDefault();
      const id = anchor.dataset.anchor;
      if (id) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const copy = target.closest<HTMLElement>('[data-copy-code]');
    if (copy && !copy.dataset.busy) {
      const code = copy.closest('.code-block')?.querySelector('code')?.textContent ?? '';
      navigator.clipboard?.writeText(code).catch(() => {});
      const previous = copy.textContent;
      copy.dataset.busy = '1';
      copy.textContent = '已复制';
      const timer = setTimeout(() => {
        copyTimers.delete(timer);
        copy.textContent = previous;
        delete copy.dataset.busy;
      }, 1500);
      copyTimers.add(timer);
    }
  };

  return (
    <ConfigProvider
      locale={localeCode() === 'zh' ? zhCN : enUS}
      theme={{
        algorithm: dark() ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
      }}
    >
      <div
        class="docs-layout"
        data-theme={dark() ? 'dark' : 'light'}
        onClick={handleLayoutClick}
      >
        <header class="docs-header">
          <div class="header-left">
            <button
              type="button"
              class="mobile-menu-btn"
              aria-label="切换导航"
              onClick={() => setSidebarOpen(!sidebarOpen())}
            >
              ☰
            </button>
            <a class="brand" href="#/" aria-label="antd-solid 首页">
              <span class="brand-mark">A</span>
              <span class="brand-text">
                <strong>antd-solid</strong>
                <small>Solid 2 · antd v6</small>
              </span>
            </a>
          </div>
          <nav class="header-nav" aria-label="顶部导航">
            <a class={['header-nav-link', route() === 'getting-started' && 'active']} href="#/getting-started">
              指南
            </a>
            <a class={['header-nav-link', route().startsWith('components/') && 'active']} href="#/components/button">
              组件
            </a>
            <a class={['header-nav-link', route() === 'plan' && 'active']} href="#/plan">
              进度
            </a>
          </nav>
          <div class="header-actions">
            <span class="version-pill">v0.1.0</span>
            <button
              type="button"
              class="header-btn"
              title="切换语言（演示 locale 响应式切换）"
              onClick={() => setLocaleCode(localeCode() === 'zh' ? 'en' : 'zh')}
            >
              {localeCode() === 'zh' ? '中 / EN' : 'EN / 中'}
            </button>
            <button
              type="button"
              class="header-btn header-theme-btn"
              title={dark() ? '切换到亮色主题' : '切换到暗色主题'}
              onClick={() => setDark(!dark())}
            >
              {dark() ? '☀ 亮色' : '☾ 暗色'}
            </button>
          </div>
        </header>

        <div class="docs-body">
          <Show when={sidebarOpen()}>
            <div class="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
          </Show>
          <aside class={['docs-sidebar', sidebarOpen() && 'open']}>
            <nav aria-label="文档导航">
              <a class={['nav-link', 'nav-home', route() === '' && 'active']} href="#/">
                首页
              </a>
              <For each={NAV_GROUPS}>
                {(group) => (
                  <div class="nav-group">
                    <div class="nav-group-title">{group.label}</div>
                    <For each={group.items}>
                      {(item) => (
                        <a
                          class={['nav-link', route() === item.slug && 'active']}
                          href={`#/${item.slug}`}
                        >
                          <span>{item.navLabel}</span>
                          <Show when={item.badge}>
                            <span class={['nav-badge', item.badge === '占位' && 'nav-badge-muted']}>
                              {item.badge}
                            </span>
                          </Show>
                        </a>
                      )}
                    </For>
                  </div>
                )}
              </For>
            </nav>
            <div class="sidebar-footer">
              <p>Solid 2 · antd v6 · MIT</p>
              <p>CSS-in-JS · Theme · i18n · SSR</p>
            </div>
          </aside>

          <main class="docs-main">
            <Show
              when={route() !== ''}
              fallback={<HomePage />}
            >
              <Show
                when={doc() && rendered()}
                fallback={
                  <div class="not-found">
                    <h1>404</h1>
                    <p>没有找到这个文档页面。</p>
                    <a class="btn-primary-link" href="#/">
                      返回首页
                    </a>
                  </div>
                }
              >
                <article class="doc-page">
                  <div class="doc-breadcrumb">
                    <a href="#/">文档</a>
                    <span>/</span>
                    <span>{doc()!.group}</span>
                    <span>/</span>
                    <span class="current">{doc()!.title}</span>
                  </div>
                  <header class="doc-header">
                    <div class="doc-title-row">
                      <h1>{rendered()!.title}</h1>
                      <Show when={doc()!.badge}>
                        <span class={['badge', doc()!.badge === '占位' && 'badge-muted']}>
                          {doc()!.badge}
                        </span>
                      </Show>
                    </div>
                    <Show when={rendered()!.introHtml}>
                      <p class="doc-intro" innerHTML={rendered()!.introHtml} />
                    </Show>
                  </header>

                  <Show when={demos().length > 0}>
                    <section class="demo-section">
                      <h2 class="section-title">代码演示</h2>
                      <div class="demo-list">
                        <For each={demos()}>
                          {(demo) => (
                            <DemoCard
                              title={demo.title}
                              description={demo.description}
                              code={demo.code}
                            >
                              {demo.render()}
                            </DemoCard>
                          )}
                        </For>
                      </div>
                    </section>
                  </Show>

                  <div class="markdown-body" innerHTML={rendered()!.html} />
                </article>
              </Show>
            </Show>
          </main>

          <Show when={rendered()}>
            <aside class="docs-toc">
              <div class="toc-inner">
                <div class="toc-title">本页目录</div>
                <Show when={demos().length > 0}>
                  <div class="toc-item toc-depth-2">代码演示</div>
                </Show>
                <For each={tocItems()} keyed={(item) => item.id}>
                  {(item) => (
                    <button
                      type="button"
                      class={['toc-item', `toc-depth-${item().depth}`]}
                      data-anchor={item().id}
                    >
                      {item().text}
                    </button>
                  )}
                </For>
              </div>
            </aside>
          </Show>
        </div>
      </div>
    </ConfigProvider>
  );
}
