import { Marked } from 'marked';
import { escapeHtml, highlightCode } from './highlight';

export interface TocItem {
  id: string;
  text: string;
  depth: number;
}

export interface RenderedDoc {
  title: string;
  introHtml: string;
  html: string;
  toc: TocItem[];
}

interface MarkdownState {
  slug: string;
  toc: TocItem[];
  slugCounts: Record<string, number>;
}

let state: MarkdownState | null = null;

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

function resolveHref(href: string, slug: string): string {
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:')
  ) {
    return href;
  }

  const [rawPath, hash] = href.split('#');
  const hashPart = hash ? `#${hash}` : '';
  const dir = slug.includes('/') ? slug.slice(0, slug.lastIndexOf('/')) : '';
  const segments = [...(dir ? dir.split('/') : []), ...rawPath.split('/')];
  const normalized: string[] = [];
  for (const segment of segments) {
    if (!segment || segment === '.') continue;
    if (segment === '..') normalized.pop();
    else normalized.push(segment);
  }
  let target = normalized.join('/').replace(/\.md$/, '');
  if (target === 'docs/README' || target === 'README' || target === 'docs') target = '';
  else if (target.startsWith('docs/')) target = target.slice('docs/'.length);
  if (target === 'PLAN') target = 'plan';
  return `#/${target}${hashPart}`;
}

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const language = (lang || 'text').trim().split(/\s+/)[0] || 'text';
      const highlighted = highlightCode(text, language);
      return (
        `<div class="code-block">` +
        `<div class="code-block-header"><span class="code-lang">${escapeHtml(language)}</span>` +
        `<button type="button" class="code-copy" data-copy-code>复制</button></div>` +
        `<pre><code class="hljs language-${escapeHtml(language)}">${highlighted}</code></pre>` +
        `</div>`
      );
    },
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      const plain = inner.replace(/<[^>]+>/g, '').trim();
      const base = slugify(plain);
      const current = state;
      let id = base;
      if (current) {
        const count = current.slugCounts[base] ?? 0;
        current.slugCounts[base] = count + 1;
        if (count > 0) id = `${base}-${count}`;
        if (depth === 2 || depth === 3) {
          current.toc.push({ id, text: plain, depth });
        }
      }
      return (
        `<h${depth} id="${id}" class="heading">${inner}` +
        `<button type="button" class="heading-anchor" data-anchor="${id}" aria-label="跳转到此标题">#</button>` +
        `</h${depth}>`
      );
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const resolved = resolveHref(href, state?.slug ?? '');
      const external = /^https?:\/\//.test(resolved);
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      const targetAttr = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(resolved)}"${titleAttr}${targetAttr}>${text}</a>`;
    },
  },
});

function splitDoc(markdown: string, fallbackTitle: string) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const h1 = lines.findIndex((line) => /^#\s+/.test(line));
  let title = fallbackTitle;
  let intro = '';
  let bodyLines = lines;

  if (h1 >= 0) {
    title = lines[h1].replace(/^#\s+/, '').trim();
    let idx = h1 + 1;
    while (idx < lines.length && lines[idx].trim() === '') idx++;
    const first = (lines[idx] ?? '').trim();
    const isParagraph =
      first.length > 0 &&
      !/^(#{1,6}\s|```|[-*+]\s|\d+\.\s|\||>|<!--)/.test(first);
    let bodyStart = idx;
    if (isParagraph) {
      const para: string[] = [];
      while (idx < lines.length && lines[idx].trim() !== '') {
        para.push(lines[idx].trim());
        idx++;
      }
      intro = para.join(' ');
      bodyStart = idx;
    }
    bodyLines = [...lines.slice(0, h1), ...lines.slice(bodyStart)];
  }

  return { title, intro, body: bodyLines.join('\n') };
}

export function renderMarkdownDoc(
  markdown: string,
  slug: string,
  fallbackTitle: string,
): RenderedDoc {
  const { title, intro, body } = splitDoc(markdown, fallbackTitle);
  state = { slug, toc: [], slugCounts: {} };
  const html = (marked.parse(body, { async: false }) as string).replace(
    /<table>/g,
    '<div class="table-wrap"><table>',
  ).replace(/<\/table>/g, '</table></div>');
  const introHtml = intro
    ? (marked.parseInline(intro, { async: false }) as string)
    : '';
  const toc = state.toc;
  state = null;
  return { title, introHtml, html, toc };
}

export function renderInlineMarkdown(markdown: string): string {
  state = null;
  return marked.parseInline(markdown, { async: false }) as string;
}
