import { compile, middleware, prefixer, serialize, stringify } from 'stylis';
import type { CSSObject, CSSPrimitive } from './types';

const UNITLESS: Record<string, boolean> = {
  animationIterationCount: true,
  aspectRatio: true,
  borderImage: true,
  borderImageOutset: true,
  borderImageSlice: true,
  borderImageWidth: true,
  boxFlex: true,
  boxFlexGroup: true,
  boxOrdinalGroup: true,
  columnCount: true,
  columns: true,
  flex: true,
  flexGrow: true,
  flexPositive: true,
  flexShrink: true,
  flexNegative: true,
  flexOrder: true,
  gridArea: true,
  gridRow: true,
  gridRowEnd: true,
  gridRowSpan: true,
  gridRowStart: true,
  gridColumn: true,
  gridColumnEnd: true,
  gridColumnSpan: true,
  gridColumnStart: true,
  fontWeight: true,
  lineClamp: true,
  lineHeight: true,
  opacity: true,
  order: true,
  orphans: true,
  tabSize: true,
  widows: true,
  zIndex: true,
  zoom: true,
  fillOpacity: true,
  floodOpacity: true,
  stopOpacity: true,
  strokeDasharray: true,
  strokeDashoffset: true,
  strokeMiterlimit: true,
  strokeOpacity: true,
  strokeWidth: true,
  scale: true,
  rotate: true,
  translate: true,
};

export function toKebabCase(name: string): string {
  if (name.startsWith('--')) return name;
  return name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

export function formatValue(key: string, value: CSSPrimitive): string | null {
  if (value === null || value === undefined || value === false || value === '') return null;
  if (typeof value === 'number') {
    if (value === 0 || UNITLESS[key]) return String(value);
    return `${value}px`;
  }
  return String(value);
}

/** Prefix top-level selectors with a low-specificity hash scope. */
function scopeSelector(selector: string, hashId: string): string {
  return selector
    .split(',')
    .map((part) => {
      const s = part.trim();
      if (!s) return s;
      if (/^(html|body|:root)\b/.test(s)) return s;
      return `:where(.${hashId})${s.startsWith(':where') ? '' : s.startsWith('&') ? s.slice(1) : s}`;
    })
    .filter(Boolean)
    .join(',');
}

function resolveNested(selector: string, style: CSSObject, out: string[]): void {
  const decls: string[] = [];
  const nested: Array<[string, CSSObject]> = [];

  for (const [key, value] of Object.entries(style)) {
    if (value === null || value === undefined || value === false) continue;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (typeof item === 'object' && item !== null) nested.push([key, item]);
      });
      continue;
    }

    if (typeof value === 'object') {
      nested.push([key, value]);
      continue;
    }

    const formatted = formatValue(key, value);
    if (formatted !== null) {
      decls.push(`${toKebabCase(key)}:${formatted};`);
    }
  }

  if (decls.length) {
    out.push(`${selector}{${decls.join('')}}`);
  }

  for (const [key, value] of nested) {
    if (key.startsWith('@')) {
      const atRule = key.startsWith('@media') || key.startsWith('@supports') || key.startsWith('@container');
      if (atRule) {
        const inner: string[] = [];
        resolveNested(selector, value, inner);
        out.push(`${key}{${inner.join('')}}`);
      } else {
        // @keyframes / @font-face / @property etc.
        const inner: string[] = [];
        resolveNested('', value, inner);
        const body = inner.map((line) => line.replace(/^\{/, '').replace(/\}$/, '')).join('');
        out.push(`${key}{${body}}`);
      }
      continue;
    }

    if (key.includes(',')) {
      const parts = key.split(',').map((p) => p.trim());
      parts.forEach((part) => {
        const child = part.includes('&') ? part.replace(/&/g, selector) : `${selector} ${part}`;
        resolveNested(child, value, out);
      });
      continue;
    }

    const child = key.includes('&') ? key.replace(/&/g, selector) : `${selector} ${key}`;
    resolveNested(child, value, out);
  }
}

/**
 * Serialize a style object into scoped CSS text.
 * Top-level keys are selectors (`&` is not needed at top level, e.g. `.ant-btn`).
 */
export function serializeStyle(style: CSSObject, hashId: string): string {
  const chunks: string[] = [];

  for (const [rawSelector, value] of Object.entries(style)) {
    if (value === null || value === undefined || value === false) continue;
    if (typeof value !== 'object' || Array.isArray(value)) continue;

    if (rawSelector.startsWith('@')) {
      if (rawSelector.startsWith('@media') || rawSelector.startsWith('@supports') || rawSelector.startsWith('@container')) {
        const inner = serializeStyle(value as CSSObject, hashId);
        chunks.push(`${rawSelector}{${inner}}`);
      } else if (rawSelector.startsWith('@keyframes')) {
        const inner: string[] = [];
        resolveNested('', value as CSSObject, inner);
        const body = inner
          .map((line) => {
            const idx = line.indexOf('{');
            return `${line.slice(0, idx)}${line.slice(idx + 1)}`;
          })
          .join('');
        chunks.push(`${rawSelector}{${body}}`);
      } else {
        const inner: string[] = [];
        resolveNested('', value as CSSObject, inner);
        chunks.push(`${rawSelector}{${inner.join('').replace(/^\{/, '').replace(/\}$/, '')}}`);
      }
      continue;
    }

    const scoped = scopeSelector(rawSelector, hashId);
    resolveNested(scoped, value as CSSObject, chunks);
  }

  const raw = chunks.join('\n');
  if (!raw) return '';
  return serialize(compile(raw), middleware([prefixer, stringify]));
}
