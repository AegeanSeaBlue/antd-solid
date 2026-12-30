import type { JSX } from '@solidjs/web';

export type StyleInput = JSX.CSSProperties | string | undefined | null | false;

function parseStyleString(style: string): Record<string, any> {
  const result: Record<string, any> = {};
  for (const declaration of style.split(';')) {
    const idx = declaration.indexOf(':');
    if (idx === -1) continue;
    const key = declaration.slice(0, idx).trim();
    const value = declaration.slice(idx + 1).trim();
    if (key && value) result[key] = value;
  }
  return result;
}

/** Normalize object/string inline styles into a single object with CSS declarations. */
export function normalizeStyle(style: StyleInput): Record<string, any> {
  if (!style) return {};
  if (typeof style === 'string') return parseStyleString(style);
  return { ...(style as Record<string, any>) };
}

/** Merge style props/reactivity-safe objects; later entries override earlier ones. */
export function mergeStyles(...styles: StyleInput[]): JSX.CSSProperties {
  const result: Record<string, any> = {};
  for (const style of styles) {
    if (!style) continue;
    Object.assign(result, normalizeStyle(style));
  }
  return result as JSX.CSSProperties;
}

/** Convert a numeric token to a CSS px length. */
export function toCssLength(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}
