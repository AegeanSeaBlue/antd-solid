import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { highlightCode } from './highlight';
import { renderInlineMarkdown } from './markdown';

export function CodeBlock(props: { code: string; lang?: string; compact?: boolean }) {
  const [copied, setCopied] = createSignal(false);
  const language = () => props.lang ?? 'tsx';
  const highlighted = createMemo(() => highlightCode(props.code, language()));
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  onSettled(() => () => {
    if (copyTimer !== undefined) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }
  });

  const copy = () => {
    navigator.clipboard?.writeText(props.code).catch(() => {});
    setCopied(true);
    if (copyTimer !== undefined) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyTimer = undefined;
      setCopied(false);
    }, 1500);
  };

  return (
    <div class={['code-block', props.compact && 'code-block--compact']}>
      <div class="code-block-header">
        <span class="code-lang">{language()}</span>
        <button type="button" class="code-copy" onClick={copy}>
          {copied() ? '已复制' : '复制'}
        </button>
      </div>
      <pre>
        <code class={`hljs language-${language()}`} innerHTML={highlighted()} />
      </pre>
    </div>
  );
}

export function DemoCard(props: {
  title: string;
  description?: string;
  code: string;
  children: JSX.Element;
}) {
  const [open, setOpen] = createSignal(false);
  return (
    <section class="demo-card">
      <div class="demo-card-head">
        <div>
          <h3 class="demo-card-title">{props.title}</h3>
          <Show when={props.description}>
            <p class="demo-card-desc" innerHTML={renderInlineMarkdown(props.description!)} />
          </Show>
        </div>
        <button
          type="button"
          class="demo-code-toggle"
          aria-expanded={open() ? 'true' : 'false'}
          onClick={() => setOpen(!open())}
        >
          {open() ? '收起代码' : '查看代码'}
        </button>
      </div>
      <div class="demo-preview">{props.children}</div>
      <Show when={open()}>
        <CodeBlock code={props.code.trim()} lang="tsx" compact />
      </Show>
    </section>
  );
}
