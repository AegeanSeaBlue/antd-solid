import { FastColor } from '@ant-design/fast-color';
import { PresetColors } from '../theme/seed';

export const PresetStatusColors = ['success', 'processing', 'error', 'default', 'warning'] as const;
export type PresetStatusColorType = (typeof PresetStatusColors)[number];

export function isPresetColor(color?: string, includeInverse = true): boolean {
  if (!color) return false;
  const raw = includeInverse && color.endsWith('-inverse') ? color.slice(0, -'-inverse'.length) : color;
  return (PresetColors as readonly string[]).includes(raw);
}

export function isPresetStatusColor(color?: string): boolean {
  if (!color) return false;
  return (PresetStatusColors as readonly string[]).includes(color);
}

/** Blend an arbitrary/alpha color over a background and return a solid hex color. */
export function getAsSolidColor(color: string, background: string): string {
  if (!color) return color;
  if (color.startsWith('var(') || background?.startsWith('var(')) return color;
  try {
    return new FastColor(color).onBackground(background).toHexString();
  } catch {
    return color;
  }
}

/** Ported from antd ColorPresets `isBright`. */
export function isBrightColor(color: string, background = '#fff'): boolean {
  if (!color || color.startsWith('var(')) return true;
  const value = new FastColor(color);
  const { r, g, b, a } = value.toRgb();
  if (a <= 0.5) {
    const hsv = new FastColor(value.toRgbString()).onBackground(background).toHsv();
    return hsv.v > 0.5;
  }
  return r * 0.299 + g * 0.587 + b * 0.114 > 192;
}

/** CSS variable helpers shared by components that expose size/gap variables. */
export function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}
