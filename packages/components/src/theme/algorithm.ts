import { FastColor } from '@ant-design/fast-color';
import { defaultPresetColors, PresetColors, seedToken, type SeedToken } from './seed';
import {
  generateColorPalettes,
  generateDarkColorPalettes,
  generateDarkNeutralColorPalettes,
  generateNeutralColorPalettes,
  getAlphaColor,
  type ColorPalette,
} from './colors';
import type { Algorithm, AliasToken, MapToken, SeedOverride } from './interface';

const getLineHeight = (fontSize: number): number => (fontSize + 8) / fontSize;
function isStableChannel(color: number) {
  return color >= 0 && color <= 255;
}

/** Blend a solid color over a background color, matching antd's theme util getAlphaColor. */
function blendAlphaColor(frontColor: string, backgroundColor: string): string {
  const { r: fR, g: fG, b: fB, a: originAlpha } = new FastColor(frontColor).toRgb();
  if (originAlpha < 1) return frontColor;
  const { r: bR, g: bG, b: bB } = new FastColor(backgroundColor).toRgb();
  for (let fA = 0.01; fA <= 1; fA += 0.01) {
    const r = Math.round((fR - bR * (1 - fA)) / fA);
    const g = Math.round((fG - bG * (1 - fA)) / fA);
    const b = Math.round((fB - bB * (1 - fA)) / fA);
    if (isStableChannel(r) && isStableChannel(g) && isStableChannel(b)) {
      return new FastColor({ r, g, b, a: Math.round(fA * 100) / 100 }).toRgbString();
    }
  }
  return new FastColor({ r: fR, g: fG, b: fB, a: 1 }).toRgbString();
}


export function getFontSizes(base: number) {
  const fontSizes = Array.from({ length: 10 }, (_, index) => {
    const i = index - 1;
    const baseSize = base * Math.E ** (i / 5);
    const intSize = index > 1 ? Math.floor(baseSize) : Math.ceil(baseSize);
    return Math.floor(intSize / 2) * 2;
  });
  fontSizes[1] = base;
  return fontSizes.map((size) => ({ size, lineHeight: getLineHeight(size) }));
}

function genFontMapToken(fontSize: number) {
  const pairs = getFontSizes(fontSize);
  const sizes = pairs.map((p) => p.size);
  const lineHeights = pairs.map((p) => p.lineHeight);
  const fontSizeMD = sizes[1];
  const fontSizeSM = sizes[0];
  const fontSizeLG = sizes[2];
  const lineHeight = lineHeights[1];
  const lineHeightSM = lineHeights[0];
  const lineHeightLG = lineHeights[2];
  return {
    fontSizeSM,
    fontSize: fontSizeMD,
    fontSizeLG,
    fontSizeXL: sizes[3],
    fontSizeHeading1: sizes[6],
    fontSizeHeading2: sizes[5],
    fontSizeHeading3: sizes[4],
    fontSizeHeading4: sizes[3],
    fontSizeHeading5: sizes[2],
    lineHeight,
    lineHeightLG,
    lineHeightSM,
    fontHeight: Math.round(lineHeight * fontSizeMD),
    fontHeightLG: Math.round(lineHeightLG * fontSizeLG),
    fontHeightSM: Math.round(lineHeightSM * fontSizeSM),
    lineHeightHeading1: lineHeights[6],
    lineHeightHeading2: lineHeights[5],
    lineHeightHeading3: lineHeights[4],
    lineHeightHeading4: lineHeights[3],
    lineHeightHeading5: lineHeights[2],
  };
}

function genSizeMapToken(token: SeedToken) {
  const { sizeUnit, sizeStep } = token;
  return {
    sizeXXL: sizeUnit * (sizeStep + 8),
    sizeXL: sizeUnit * (sizeStep + 4),
    sizeLG: sizeUnit * (sizeStep + 2),
    sizeMD: sizeUnit * (sizeStep + 1),
    sizeMS: sizeUnit * sizeStep,
    size: sizeUnit * sizeStep,
    sizeSM: sizeUnit * (sizeStep - 1),
    sizeXS: sizeUnit * (sizeStep - 2),
    sizeXXS: sizeUnit * (sizeStep - 3),
  };
}

function genControlHeight(token: Pick<SeedToken, 'controlHeight'>) {
  return {
    controlHeightSM: token.controlHeight * 0.75,
    controlHeightXS: token.controlHeight * 0.5,
    controlHeightLG: token.controlHeight * 1.25,
  };
}

function genRadius(radiusBase: number) {
  let radiusLG = radiusBase;
  let radiusSM = radiusBase;
  let radiusXS = radiusBase;
  let radiusOuter = radiusBase;
  if (radiusBase < 6 && radiusBase >= 5) radiusLG = radiusBase + 1;
  else if (radiusBase < 16 && radiusBase >= 6) radiusLG = radiusBase + 2;
  else if (radiusBase >= 16) radiusLG = 16;

  if (radiusBase < 7 && radiusBase >= 5) radiusSM = 4;
  else if (radiusBase < 8 && radiusBase >= 7) radiusSM = 5;
  else if (radiusBase < 14 && radiusBase >= 8) radiusSM = 6;
  else if (radiusBase < 16 && radiusBase >= 14) radiusSM = 7;
  else if (radiusBase >= 16) radiusSM = 8;

  if (radiusBase < 6 && radiusBase >= 2) radiusXS = 1;
  else if (radiusBase >= 6) radiusXS = 2;

  if (radiusBase > 4 && radiusBase < 8) radiusOuter = 4;
  else if (radiusBase >= 8) radiusOuter = 6;

  return { borderRadius: radiusBase, borderRadiusXS: radiusXS, borderRadiusSM: radiusSM, borderRadiusLG: radiusLG, borderRadiusOuter: radiusOuter };
}

function genCommonMapToken(token: SeedToken) {
  const { motionUnit, motionBase, borderRadius, lineWidth } = token;
  return {
    motionDurationFast: `${(motionBase + motionUnit).toFixed(1)}s`,
    motionDurationMid: `${(motionBase + motionUnit * 2).toFixed(1)}s`,
    motionDurationSlow: `${(motionBase + motionUnit * 3).toFixed(1)}s`,
    lineWidthBold: lineWidth + 1,
    ...genRadius(borderRadius),
  };
}

interface PaletteGenerators {
  generateColorPalettes: (baseColor: string) => ColorPalette;
  generateNeutralColorPalettes: (bgBase: string, textBase: string, shadow?: string) => Record<string, string>;
}

function genColorMapToken(seed: SeedToken, generators: PaletteGenerators) {
  const { colorSuccess, colorWarning, colorError, colorInfo, colorPrimary, colorBgBase, colorTextBase, colorShadow } = seed;
  const primaryColors = generators.generateColorPalettes(colorPrimary);
  const successColors = generators.generateColorPalettes(colorSuccess);
  const warningColors = generators.generateColorPalettes(colorWarning);
  const errorColors = generators.generateColorPalettes(colorError);
  const infoColors = generators.generateColorPalettes(colorInfo);
  const neutralColors = generators.generateNeutralColorPalettes(colorBgBase, colorTextBase, colorShadow);
  const colorLink = seed.colorLink || colorInfo;
  const linkColors = generators.generateColorPalettes(colorLink);
  const colorErrorBgFilledHover = new FastColor(errorColors[1]).mix(new FastColor(errorColors[3]), 50).toHexString();
  const presetColorTokens: Record<string, string> = {};
  PresetColors.forEach((colorKey) => {
    const base = seed[colorKey];
    if (base) {
      const palette = generators.generateColorPalettes(base);
      presetColorTokens[`${colorKey}Hover`] = palette[5];
      presetColorTokens[`${colorKey}Active`] = palette[7];
    }
  });

  return {
    ...neutralColors,
    colorPrimaryBg: primaryColors[1],
    colorPrimaryBgHover: primaryColors[2],
    colorPrimaryBorder: primaryColors[3],
    colorPrimaryBorderHover: primaryColors[4],
    colorPrimaryHover: primaryColors[5],
    colorPrimary: primaryColors[6],
    colorPrimaryActive: primaryColors[7],
    colorPrimaryTextHover: primaryColors[8],
    colorPrimaryText: primaryColors[9],
    colorPrimaryTextActive: primaryColors[10],
    colorSuccessBg: successColors[1],
    colorSuccessBgHover: successColors[2],
    colorSuccessBorder: successColors[3],
    colorSuccessBorderHover: successColors[4],
    colorSuccessHover: successColors[4],
    colorSuccess: successColors[6],
    colorSuccessActive: successColors[7],
    colorSuccessTextHover: successColors[8],
    colorSuccessText: successColors[9],
    colorSuccessTextActive: successColors[10],
    colorErrorBg: errorColors[1],
    colorErrorBgHover: errorColors[2],
    colorErrorBgFilledHover,
    colorErrorBgActive: errorColors[3],
    colorErrorBorder: errorColors[3],
    colorErrorBorderHover: errorColors[4],
    colorErrorHover: errorColors[5],
    colorError: errorColors[6],
    colorErrorActive: errorColors[7],
    colorErrorTextHover: errorColors[8],
    colorErrorText: errorColors[9],
    colorErrorTextActive: errorColors[10],
    colorWarningBg: warningColors[1],
    colorWarningBgHover: warningColors[2],
    colorWarningBorder: warningColors[3],
    colorWarningBorderHover: warningColors[4],
    colorWarningHover: warningColors[4],
    colorWarning: warningColors[6],
    colorWarningActive: warningColors[7],
    colorWarningTextHover: warningColors[8],
    colorWarningText: warningColors[9],
    colorWarningTextActive: warningColors[10],
    colorInfoBg: infoColors[1],
    colorInfoBgHover: infoColors[2],
    colorInfoBorder: infoColors[3],
    colorInfoBorderHover: infoColors[4],
    colorInfoHover: infoColors[4],
    colorInfo: infoColors[6],
    colorInfoActive: infoColors[7],
    colorInfoTextHover: infoColors[8],
    colorInfoText: infoColors[9],
    colorInfoTextActive: infoColors[10],
    colorLinkHover: linkColors[4],
    colorLink: linkColors[6],
    colorLinkActive: linkColors[7],
    ...presetColorTokens,
    colorBgMask: new FastColor('#000').setA(0.45).toRgbString(),
    colorWhite: '#fff',
  };
}

function genPresetPalettes(token: SeedToken, generator: (baseColor: string) => ColorPalette) {
  const result: Record<string, string> = {};
  Object.keys(defaultPresetColors).forEach((colorKey) => {
    const colors = generator(token[colorKey as keyof SeedToken] as string);
    for (let i = 0; i < 10; i++) {
      result[`${colorKey}-${i + 1}`] = colors[(i + 1) as keyof ColorPalette];
      result[`${colorKey}${i + 1}`] = colors[(i + 1) as keyof ColorPalette];
    }
  });
  return result;
}

/** Default (light) algorithm, ported from antd v6 `theme/themes/default`. */
export const defaultAlgorithm: Algorithm = (token: SeedToken): MapToken => {
  const colorPalettes = genPresetPalettes(token, generateColorPalettes);
  return {
    ...token,
    ...colorPalettes,
    ...genColorMapToken(token, { generateColorPalettes, generateNeutralColorPalettes }),
    ...genFontMapToken(token.fontSize),
    ...genSizeMapToken(token),
    ...genControlHeight(token),
    ...genCommonMapToken(token),
  } as MapToken;
};

/** Dark algorithm, ported from antd v6 `theme/themes/dark`. */
export const darkAlgorithm: Algorithm = (token: SeedToken, mapToken?: MapToken): MapToken => {
  const colorPalettes = genPresetPalettes(token, generateDarkColorPalettes);
  const mergedMapToken = mapToken ?? defaultAlgorithm(token);
  const colorMapToken = genColorMapToken(token, {
    generateColorPalettes: generateDarkColorPalettes,
    generateNeutralColorPalettes: generateDarkNeutralColorPalettes,
  });
  const presetColorHoverActiveTokens: Record<string, string> = {};
  PresetColors.forEach((colorKey) => {
    const base = token[colorKey];
    if (base) {
      const palette = generateDarkColorPalettes(base);
      presetColorHoverActiveTokens[`${colorKey}Hover`] = palette[7];
      presetColorHoverActiveTokens[`${colorKey}Active`] = palette[5];
    }
  });
  return {
    ...mergedMapToken,
    ...colorPalettes,
    ...colorMapToken,
    ...presetColorHoverActiveTokens,
    colorPrimaryBg: colorMapToken.colorPrimaryBorder,
    colorPrimaryBgHover: colorMapToken.colorPrimaryBorderHover,
  } as MapToken;
};

/** Compact algorithm, ported from antd v6 `theme/themes/compact`. */
export const compactAlgorithm: Algorithm = (token: SeedToken, mapToken?: MapToken): MapToken => {
  const mergedMapToken = mapToken ?? defaultAlgorithm(token);
  const fontSize = mergedMapToken.fontSizeSM;
  const controlHeight = mergedMapToken.controlHeight - 4;
  const { sizeUnit, sizeStep } = token;
  const compactSizeStep = sizeStep - 2;
  return {
    ...mergedMapToken,
    sizeXXL: sizeUnit * (compactSizeStep + 10),
    sizeXL: sizeUnit * (compactSizeStep + 6),
    sizeLG: sizeUnit * (compactSizeStep + 2),
    sizeMD: sizeUnit * (compactSizeStep + 2),
    sizeMS: sizeUnit * (compactSizeStep + 1),
    size: sizeUnit * compactSizeStep,
    sizeSM: sizeUnit * compactSizeStep,
    sizeXS: sizeUnit * (compactSizeStep - 1),
    sizeXXS: sizeUnit * (compactSizeStep - 1),
    ...genFontMapToken(fontSize),
    controlHeight,
    ...genControlHeight({ ...mergedMapToken, controlHeight }),
  } as MapToken;
};

/** Alias formatter, ported from antd v6 `theme/util/alias`. */
export function formatToken(derivativeToken: MapToken & { override?: Record<string, any> }): AliasToken {
  const { override = {}, ...restToken } = derivativeToken;
  const overrideTokens: Record<string, any> = { ...override };
  Object.keys(seedToken).forEach((key) => {
    delete overrideTokens[key];
  });
  const mergedToken: any = { ...restToken, ...overrideTokens };

  const shadowBaseColor = new FastColor(mergedToken.colorShadow);
  const shadowBaseAlpha = shadowBaseColor.a;
  const getShadowColor = (alpha: number) => shadowBaseColor.clone().setA(shadowBaseAlpha * alpha).toRgbString();

  const screenXS = 480;
  const screenSM = 576;
  const screenMD = 768;
  const screenLG = 992;
  const screenXL = 1200;
  const screenXXL = 1600;
  const screenXXXL = 1920;

  if (mergedToken.motion === false) {
    mergedToken.motionDurationFast = '0s';
    mergedToken.motionDurationMid = '0s';
    mergedToken.motionDurationSlow = '0s';
  }

  return {
    ...mergedToken,
    colorFillContent: mergedToken.colorFillSecondary,
    colorFillContentHover: mergedToken.colorFill,
    colorFillAlter: mergedToken.colorFillQuaternary,
    colorBgContainerDisabled: mergedToken.colorFillTertiary,
    colorBorderBg: mergedToken.colorBgContainer,
    colorSplit: blendAlphaColor(mergedToken.colorBorderSecondary, mergedToken.colorBgContainer),
    colorTextPlaceholder: mergedToken.colorTextQuaternary,
    colorTextDisabled: mergedToken.colorTextQuaternary,
    colorTextHeading: mergedToken.colorText,
    colorTextLabel: mergedToken.colorTextSecondary,
    colorTextDescription: mergedToken.colorTextTertiary,
    colorTextLightSolid: mergedToken.colorWhite,
    colorHighlight: mergedToken.colorError,
    colorBgTextHover: mergedToken.colorFillSecondary,
    colorBgTextActive: mergedToken.colorFill,
    colorIcon: mergedToken.colorTextTertiary,
    colorIconHover: mergedToken.colorText,
    colorErrorOutline: blendAlphaColor(mergedToken.colorErrorBg, mergedToken.colorBgContainer),
    colorWarningOutline: blendAlphaColor(mergedToken.colorWarningBg, mergedToken.colorBgContainer),
    colorErrorAffix: mergedToken.colorError,
    colorWarningAffix: mergedToken.colorWarning,
    fontHeight: Math.round(mergedToken.fontSize * mergedToken.lineHeight),
    fontHeightSM: Math.round(mergedToken.fontSizeSM * mergedToken.lineHeightSM),
    fontHeightLG: Math.round(mergedToken.fontSizeLG * mergedToken.lineHeightLG),
    fontSizeIcon: mergedToken.fontSizeSM,
    lineWidthFocus: mergedToken.focusOutline === false ? 0 : mergedToken.lineWidth * 3,
    controlOutlineWidth: mergedToken.lineWidth * 2,
    controlInteractiveSize: mergedToken.controlHeight / 2,
    controlItemBgHover: mergedToken.colorFillTertiary,
    controlItemBgActive: mergedToken.colorPrimaryBg,
    controlItemBgActiveHover: mergedToken.colorPrimaryBgHover,
    controlItemBgActiveDisabled: mergedToken.colorFill,
    controlTmpOutline: mergedToken.colorFillQuaternary,
    controlOutline: blendAlphaColor(mergedToken.colorPrimaryBg, mergedToken.colorBgContainer),
    fontWeightStrong: 600,
    opacityLoading: 0.65,
    linkDecoration: 'none',
    linkHoverDecoration: 'none',
    linkFocusDecoration: 'none',
    controlPaddingHorizontal: 12,
    controlPaddingHorizontalSM: 8,
    paddingXXS: mergedToken.sizeXXS,
    paddingXS: mergedToken.sizeXS,
    paddingSM: mergedToken.sizeSM,
    padding: mergedToken.size,
    paddingMD: mergedToken.sizeMD,
    paddingLG: mergedToken.sizeLG,
    paddingXL: mergedToken.sizeXL,
    paddingContentHorizontalLG: mergedToken.sizeLG,
    paddingContentVerticalLG: mergedToken.sizeMS,
    paddingContentHorizontal: mergedToken.sizeMS,
    paddingContentVertical: mergedToken.sizeSM,
    paddingContentHorizontalSM: mergedToken.size,
    paddingContentVerticalSM: mergedToken.sizeXS,
    marginXXS: mergedToken.sizeXXS,
    marginXS: mergedToken.sizeXS,
    marginSM: mergedToken.sizeSM,
    margin: mergedToken.size,
    marginMD: mergedToken.sizeMD,
    marginLG: mergedToken.sizeLG,
    marginXL: mergedToken.sizeXL,
    marginXXL: mergedToken.sizeXXL,
    boxShadow: `0 6px 16px 0 ${getShadowColor(0.08)}, 0 3px 6px -4px ${getShadowColor(0.12)}, 0 9px 28px 8px ${getShadowColor(0.05)}`,
    boxShadowSecondary: `0 6px 16px 0 ${getShadowColor(0.08)}, 0 3px 6px -4px ${getShadowColor(0.12)}, 0 9px 28px 8px ${getShadowColor(0.05)}`,
    boxShadowTertiary: `0 1px 2px 0 ${getShadowColor(0.05)}, 0 1px 6px -1px ${getShadowColor(0.03)}, 0 2px 4px 0 ${getShadowColor(0.03)}`,
    screenXS,
    screenXSMin: screenXS,
    screenXSMax: screenSM - 1,
    screenSM,
    screenSMMin: screenSM,
    screenSMMax: screenMD - 1,
    screenMD,
    screenMDMin: screenMD,
    screenMDMax: screenLG - 1,
    screenLG,
    screenLGMin: screenLG,
    screenLGMax: screenXL - 1,
    screenXL,
    screenXLMin: screenXL,
    screenXLMax: screenXXL - 1,
    screenXXL,
    screenXXLMin: screenXXL,
    screenXXLMax: screenXXXL - 1,
    screenXXXL,
    screenXXXLMin: screenXXXL,
    boxShadowPopoverArrow: `2px 2px 5px ${getShadowColor(0.05)}`,
    dropShadowPopover: `drop-shadow(0 6px 16px ${getShadowColor(0.08)}) drop-shadow(0 3px 6px ${getShadowColor(0.12)}) drop-shadow(0 9px 28px ${getShadowColor(0.05)})`,
    boxShadowCard: `0 1px 2px -2px ${getShadowColor(0.16)}, 0 3px 6px 0 ${getShadowColor(0.12)}, 0 5px 12px 4px ${getShadowColor(0.09)}`,
    boxShadowDrawerRight: `-6px 0 16px 0 ${getShadowColor(0.08)}, -3px 0 6px -4px ${getShadowColor(0.12)}, -9px 0 28px 8px ${getShadowColor(0.05)}`,
    boxShadowDrawerLeft: `6px 0 16px 0 ${getShadowColor(0.08)}, 3px 0 6px -4px ${getShadowColor(0.12)}, 9px 0 28px 8px ${getShadowColor(0.05)}`,
    boxShadowDrawerUp: `0 6px 16px 0 ${getShadowColor(0.08)}, 0 3px 6px -4px ${getShadowColor(0.12)}, 0 9px 28px 8px ${getShadowColor(0.05)}`,
    boxShadowDrawerDown: `0 -6px 16px 0 ${getShadowColor(0.08)}, 0 -3px 6px -4px ${getShadowColor(0.12)}, 0 -9px 28px 8px ${getShadowColor(0.05)}`,
    ...overrideTokens,
  } as AliasToken;
}

const seedKeys = new Set(Object.keys(seedToken));

/** Derive final alias tokens from overrides + algorithms. Pure and memo-friendly. */
export function deriveToken(overrides: SeedOverride = {}, algorithm?: Algorithm | Algorithm[]): AliasToken {
  const seedOverrides: Record<string, any> = {};
  for (const key of Object.keys(overrides)) {
    if (seedKeys.has(key)) seedOverrides[key] = overrides[key];
  }
  const seed = { ...seedToken, ...seedOverrides } as SeedToken;
  const algs = algorithm === undefined ? [defaultAlgorithm] : Array.isArray(algorithm) ? algorithm : [algorithm];
  let map = defaultAlgorithm(seed);
  for (const alg of algs) {
    map = alg(seed, map);
  }
  return formatToken({ ...map, override: overrides });
}

export { getLineHeight };
