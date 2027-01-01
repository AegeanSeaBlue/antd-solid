export interface WatermarkFont {
  color?: string;
  fontSize?: number | string;
  fontWeight?: 'normal' | 'lighter' | 'bold' | 'bolder' | number;
  fontStyle?: 'none' | 'normal' | 'italic' | 'oblique';
  fontFamily?: string;
  textAlign?: 'center' | 'left' | 'right' | 'start' | 'end';
}

export interface WatermarkText {
  text: string;
  font?: WatermarkFont;
}

export type WatermarkContent = string | WatermarkText;

export interface ContentLine {
  text: string;
  font: WatermarkFont;
}

export function toLowercaseSeparator(key: string): string {
  return key.replace(/([A-Z])/g, '-$1').toLowerCase();
}

export function getStyleStr(style: Record<string, any>): string {
  return Object.keys(style)
    .map((key) => `${toLowercaseSeparator(key)}: ${style[key]};`)
    .join(' ');
}

export function getPixelRatio(): number {
  return typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
}

export function getFontSize(font: WatermarkFont, ratio = 1): number {
  return Number(font.fontSize) * ratio;
}

export function getCanvasFont(font: WatermarkFont, ratio = 1, lineHeight?: number): string {
  const mergedLineHeight = lineHeight === undefined ? '' : `/${lineHeight}px`;
  const fontStyle = font.fontStyle === 'none' ? 'normal' : font.fontStyle;
  return `${fontStyle} normal ${font.fontWeight} ${getFontSize(font, ratio)}px${mergedLineHeight} ${font.fontFamily}`;
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.prototype.toString.call(value) === '[object Object]'
  );
}

function toList<T>(val: T | T[] | undefined | null): T[] {
  if (val === null || val === undefined) return [];
  return Array.isArray(val) ? val : [val];
}

export function getContentLines(
  content: WatermarkContent | WatermarkContent[] | undefined,
  font: WatermarkFont,
): ContentLine[] {
  return toList(content).map((item) => {
    if (isPlainObject(item)) {
      return {
        text: item.text ?? '',
        font: { ...font, ...(item.font ?? {}) },
      };
    }
    return {
      text: (item as string) ?? '',
      font,
    };
  });
}

export function reRendering(
  mutation: MutationRecord,
  isWatermarkEle: (ele: Node) => boolean,
): boolean {
  let flag = false;
  if (mutation.removedNodes.length) {
    flag = Array.from(mutation.removedNodes).some(isWatermarkEle);
  }
  if (mutation.type === 'attributes' && isWatermarkEle(mutation.target)) {
    flag = true;
  }
  return flag;
}
