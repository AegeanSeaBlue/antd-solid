import { presetPrimaryColors } from '@ant-design/colors';
import { isNumber } from '../_util/is';

export function validProgress(progress: number | undefined): number {
  if (!progress || progress < 0) return 0;
  if (progress > 100) return 100;
  return progress;
}

export function getSuccessPercent(props: { success?: { percent?: number } }): number | undefined {
  let percent: number | undefined;
  if (props.success && 'percent' in props.success) {
    percent = props.success.percent;
  }
  return percent;
}

export function getPercentage(props: {
  percent?: number;
  success?: { percent?: number };
}): [number, number] {
  const realSuccessPercent = validProgress(getSuccessPercent(props));
  return [realSuccessPercent, validProgress((props.percent ?? 0) - realSuccessPercent)];
}

export function getStrokeColor(props: {
  success?: { strokeColor?: string };
  strokeColor?: string | string[] | Record<string, any>;
}): [string, any] {
  const successColor = props.success?.strokeColor;
  return [successColor || presetPrimaryColors.green, props.strokeColor || null];
}

export type ProgressSizeInput =
  | number
  | string
  | [number | string, number | string]
  | { width?: number | string; height?: number | string }
  | undefined;

export function getSize(
  size: ProgressSizeInput,
  type: 'step' | 'line' | 'circle' | 'dashboard',
  extra?: { steps?: number; strokeWidth?: number },
): [number | string, number] {
  let width: number | string = -1;
  let height = -1;
  if (type === 'step') {
    const strokeWidth = extra?.strokeWidth;
    if (typeof size === 'string' || typeof size === 'undefined') {
      width = size === 'small' ? 2 : 14;
      height = strokeWidth ?? 8;
    } else if (isNumber(size)) {
      [width, height] = [size, size];
    } else if (Array.isArray(size)) {
      width = size[0] ?? 14;
      height = (size[1] as number) ?? 8;
    } else if (size && typeof size === 'object') {
      width = size.width ?? 14;
      height = (size.height as number) ?? 8;
    }
    (width as number) *= extra?.steps ?? 1;
  } else if (type === 'line') {
    const strokeWidth = extra?.strokeWidth;
    if (typeof size === 'string' || typeof size === 'undefined') {
      height = strokeWidth || (size === 'small' ? 6 : 8);
    } else if (isNumber(size)) {
      [width, height] = [size, size];
    } else if (Array.isArray(size)) {
      width = size[0] ?? -1;
      height = (size[1] as number) ?? 8;
    } else if (size && typeof size === 'object') {
      width = size.width ?? -1;
      height = (size.height as number) ?? 8;
    }
  } else if (type === 'circle' || type === 'dashboard') {
    if (typeof size === 'string' || typeof size === 'undefined') {
      [width, height] = size === 'small' ? [60, 60] : [120, 120];
    } else if (isNumber(size)) {
      [width, height] = [size, size];
    } else if (Array.isArray(size)) {
      const v = (size[0] ?? (size[1] as number) ?? 120) as number;
      [width, height] = [v, v];
    } else if (size && typeof size === 'object') {
      const v = (size.width ?? size.height ?? 120) as number;
      [width, height] = [v, v];
    }
  }
  return [width, height];
}
