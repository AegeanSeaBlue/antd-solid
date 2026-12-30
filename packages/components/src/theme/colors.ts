import { generate, presetDarkPalettes, presetPrimaryColors } from '@ant-design/colors';
import { FastColor } from '@ant-design/fast-color';

export interface ColorPalette {
  1: string;
  2: string;
  3: string;
  4: string;
  5: string;
  6: string;
  7: string;
  8: string;
  9: string;
  10: string;
}

export const getAlphaColor = (baseColor: string, alpha: number): string =>
  new FastColor(baseColor).setA(alpha).toRgbString();

export const getSolidColor = (baseColor: string, brightness: number): string =>
  new FastColor(baseColor).darken(brightness).toHexString();

export const getDarkSolidColor = (baseColor: string, brightness: number): string =>
  new FastColor(baseColor).lighten(brightness).toHexString();

export const generateColorPalettes = (baseColor: string): ColorPalette => {
  const colors = generate(baseColor);
  return {
    1: colors[0],
    2: colors[1],
    3: colors[2],
    4: colors[3],
    5: colors[4],
    6: colors[5],
    7: colors[6],
    8: colors[4],
    9: colors[5],
    10: colors[6],
  };
};

export const generateNeutralColorPalettes = (
  bgBaseColor: string,
  textBaseColor: string,
  shadowColor?: string,
) => {
  const colorBgBase = bgBaseColor || '#fff';
  const colorTextBase = textBaseColor || '#000';
  const colorShadow = shadowColor || '#000';
  return {
    colorBgBase,
    colorTextBase,
    colorShadow,
    colorText: getAlphaColor(colorTextBase, 0.88),
    colorTextSecondary: getAlphaColor(colorTextBase, 0.65),
    colorTextTertiary: getAlphaColor(colorTextBase, 0.45),
    colorTextQuaternary: getAlphaColor(colorTextBase, 0.25),
    colorFill: getAlphaColor(colorTextBase, 0.15),
    colorFillSecondary: getAlphaColor(colorTextBase, 0.06),
    colorFillTertiary: getAlphaColor(colorTextBase, 0.04),
    colorFillQuaternary: getAlphaColor(colorTextBase, 0.02),
    colorBgSolid: getAlphaColor(colorTextBase, 1),
    colorBgSolidHover: getAlphaColor(colorTextBase, 0.75),
    colorBgSolidActive: getAlphaColor(colorTextBase, 0.95),
    colorBgLayout: getSolidColor(colorBgBase, 4),
    colorBgContainer: getSolidColor(colorBgBase, 0),
    colorBgElevated: getSolidColor(colorBgBase, 0),
    colorBgSpotlight: getAlphaColor(colorTextBase, 0.85),
    colorBgBlur: 'transparent',
    colorBorder: getSolidColor(colorBgBase, 15),
    colorBorderDisabled: getSolidColor(colorBgBase, 15),
    colorBorderSecondary: getSolidColor(colorBgBase, 6),
  };
};

const presetDarkPaletteMap = new Map<string, string[]>();
Object.keys(presetPrimaryColors).forEach((key) => {
  const palette = presetDarkPalettes[key];
  if (!palette) return;
  const primary = presetPrimaryColors[key];
  presetDarkPaletteMap.set(primary, palette);
  presetDarkPaletteMap.set(primary.toLowerCase(), palette);
});

export const generateDarkPalette = (baseColor: string): string[] => {
  const preset = presetDarkPaletteMap.get(baseColor);
  return preset ?? generate(baseColor, { theme: 'dark' });
};

export const generateDarkColorPalettes = (baseColor: string): ColorPalette => {
  const colors = generateDarkPalette(baseColor);
  return {
    1: colors[0],
    2: colors[1],
    3: colors[2],
    4: colors[3],
    5: colors[6],
    6: colors[5],
    7: colors[4],
    8: colors[6],
    9: colors[5],
    10: colors[4],
  };
};

export const generateDarkNeutralColorPalettes = (
  bgBaseColor: string,
  textBaseColor: string,
  shadowColor?: string,
) => {
  const colorBgBase = bgBaseColor || '#000';
  const colorTextBase = textBaseColor || '#fff';
  const colorShadow = shadowColor || 'rgba(255, 255, 255, 0.2)';
  return {
    colorBgBase,
    colorTextBase,
    colorShadow,
    colorText: getAlphaColor(colorTextBase, 0.85),
    colorTextSecondary: getAlphaColor(colorTextBase, 0.65),
    colorTextTertiary: getAlphaColor(colorTextBase, 0.45),
    colorTextQuaternary: getAlphaColor(colorTextBase, 0.25),
    colorFill: getAlphaColor(colorTextBase, 0.18),
    colorFillSecondary: getAlphaColor(colorTextBase, 0.12),
    colorFillTertiary: getAlphaColor(colorTextBase, 0.08),
    colorFillQuaternary: getAlphaColor(colorTextBase, 0.04),
    colorBgSolid: getAlphaColor(colorTextBase, 0.95),
    colorBgSolidHover: getAlphaColor(colorTextBase, 1),
    colorBgSolidActive: getAlphaColor(colorTextBase, 0.9),
    colorBgElevated: getDarkSolidColor(colorBgBase, 12),
    colorBgContainer: getDarkSolidColor(colorBgBase, 8),
    colorBgLayout: getDarkSolidColor(colorBgBase, 0),
    colorBgSpotlight: getDarkSolidColor(colorBgBase, 26),
    colorBgBlur: getAlphaColor(colorTextBase, 0.04),
    colorBorder: getDarkSolidColor(colorBgBase, 26),
    colorBorderDisabled: getDarkSolidColor(colorBgBase, 26),
    colorBorderSecondary: getDarkSolidColor(colorBgBase, 19),
  };
};
