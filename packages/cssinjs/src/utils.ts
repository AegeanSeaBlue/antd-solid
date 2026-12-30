import hash from '@emotion/hash';

export function hashString(value: string): string {
  return hash(value);
}

/** Format a numeric value to a CSS length, matching antd's `unit()` helper. */
export function unit(value: number | string | undefined | null): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') return `${value}px`;
  return value;
}
