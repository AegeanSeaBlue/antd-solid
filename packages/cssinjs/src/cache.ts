import { isServer } from '@solidjs/web';
import type { Cache } from './types';

let cacheSeed = 0;

/** Escape an attribute value in a selector; falls back when CSS.escape is unavailable (SSR/jsdom). */
function escapeCss(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(value);
  return value.replace(/["\\]/g, '\\$&');
}

export function createCache(): Cache {
  return {
    id: ++cacheSeed,
    styles: new Map(),
    elements: new Map(),
  };
}

const defaultCache = createCache();

export function getDefaultCache(): Cache {
  return defaultCache;
}

export interface RegisterStyleOptions {
  cache: Cache;
  hashId: string;
  key: string;
  css: string;
  container?: Element | (() => Element);
  nonce?: string;
}

function resolveContainer(container?: Element | (() => Element)): Element | undefined {
  if (!container) {
    if (typeof document === 'undefined') return undefined;
    return document.head;
  }
  return typeof container === 'function' ? container() : container;
}

export function registerStyle(options: RegisterStyleOptions): void {
  const { cache, hashId, key, css, container, nonce } = options;
  const styleKey = `${key}:${hashId}`;
  if (cache.styles.has(styleKey)) return;

  cache.styles.set(styleKey, css);

  // SSR never touches the DOM. Extraction is handled by extractStyle(cache).
  if (isServer || typeof document === 'undefined') return;

  const existing = cache.elements.get(styleKey);
  if (existing && existing.isConnected) return;

  const existingInDom = document.querySelector<HTMLStyleElement>(
    `style[data-css-hash="${escapeCss(styleKey)}"]`,
  );
  if (existingInDom) {
    cache.elements.set(styleKey, existingInDom);
    return;
  }

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-css-hash', styleKey);
  styleEl.setAttribute('data-token-hash', hashId);
  styleEl.setAttribute('data-rc-order', 'prepend');
  if (nonce) styleEl.nonce = nonce;
  styleEl.textContent = css;

  const target = resolveContainer(container) ?? document.head;
  target.insertBefore(styleEl, target.firstChild);
  cache.elements.set(styleKey, styleEl);
}

/**
 * Extract all registered styles as `<style>` tags (or plain CSS text).
 * Call this once per request after rendering when using a per-request cache.
 */
export function extractStyle(cache: Cache, plain = false): string {
  const chunks: string[] = [];
  for (const [styleKey, css] of cache.styles) {
    if (!css) continue;
    if (plain) {
      chunks.push(css);
    } else {
      chunks.push(
        `<style data-rc-order="prepend" data-css-hash="${styleKey}" data-token-hash="${styleKey.split(':').pop()}">${css}</style>`,
      );
    }
  }
  return chunks.join(plain ? '\n' : '');
}
