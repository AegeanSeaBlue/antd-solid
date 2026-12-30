import { FastColor } from '@ant-design/fast-color';
import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';
import { PresetColors } from '../theme/seed';

const getLineHeight = (fontSize: number) => (fontSize + 8) / fontSize;

function isStableChannel(color: number) {
  return color >= 0 && color <= 255;
}

/** Blend a solid color over a background color, ported from antd's theme util getAlphaColor. */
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

/** Ported from antd ColorPresets `isBright` (the bg passed by Button token is '#fff'). */
function isBright(colorValue: string): boolean {
  const value = new FastColor(colorValue);
  const { r, g, b, a } = value.toRgb();
  if (a <= 0.5) {
    const hsv = new FastColor(value.toRgbString()).onBackground('#fff').toHsv();
    return hsv.v > 0.5;
  }
  return r * 0.299 + g * 0.587 + b * 0.114 > 192;
}

function resetIcon(): CSSObject {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    color: 'inherit',
    fontStyle: 'normal',
    lineHeight: 0,
    textAlign: 'center',
    textTransform: 'none',
    verticalAlign: '-0.125em',
    textRendering: 'optimizeLegibility',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    '> *': { lineHeight: 1 },
    svg: { display: 'inline-block', verticalAlign: 'inherit' },
  };
}

function genNoMotionStyle(): CSSObject {
  return {
    '@media (prefers-reduced-motion: reduce)': {
      '&, &::before, &::after': {
        transition: 'none',
        animation: 'none',
      },
    },
  };
}

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const contentFontSize = token.contentFontSize ?? token.fontSize;
  const contentFontSizeSM = token.contentFontSizeSM ?? token.fontSize;
  const contentFontSizeLG = token.contentFontSizeLG ?? token.fontSizeLG;
  const contentLineHeight = token.contentLineHeight ?? getLineHeight(contentFontSize);
  const contentLineHeightSM = token.contentLineHeightSM ?? getLineHeight(contentFontSizeSM);
  const contentLineHeightLG = token.contentLineHeightLG ?? getLineHeight(contentFontSizeLG);
  const solidTextColor = isBright(token.colorBgSolid) ? '#000' : '#fff';

  const shadowColorTokens: Record<string, string> = {};
  for (const colorKey of PresetColors) {
    shadowColorTokens[`${colorKey}ShadowColor`] = `0 ${token.controlOutlineWidth}px 0 ${blendAlphaColor(
      token[`${colorKey}1`] as string,
      token.colorBgContainer,
    )}`;
  }

  return {
    ...shadowColorTokens,
    fontWeight: 400,
    iconGap: token.marginXS,
    defaultShadow: `0 ${token.controlOutlineWidth}px 0 ${token.controlTmpOutline}`,
    primaryShadow: `0 ${token.controlOutlineWidth}px 0 ${token.controlOutline}`,
    dangerShadow: `0 ${token.controlOutlineWidth}px 0 ${token.colorErrorOutline}`,
    primaryColor: token.colorTextLightSolid,
    dangerColor: token.colorTextLightSolid,
    borderColorDisabled: token.colorBorderDisabled,
    defaultGhostColor: token.colorBgContainer,
    ghostBg: 'transparent',
    defaultGhostBorderColor: token.colorBgContainer,
    paddingInline: token.paddingContentHorizontal - token.lineWidth,
    paddingInlineLG: token.paddingContentHorizontal - token.lineWidth,
    paddingInlineSM: 8 - token.lineWidth,
    onlyIconSize: 'inherit',
    onlyIconSizeSM: 'inherit',
    onlyIconSizeLG: 'inherit',
    groupBorderColor: token.colorPrimaryHover,
    linkHoverBg: 'transparent',
    textTextColor: token.colorText,
    textTextHoverColor: token.colorText,
    textTextActiveColor: token.colorText,
    textHoverBg: token.colorFillTertiary,
    defaultColor: token.colorText,
    defaultBg: token.colorBgContainer,
    defaultBorderColor: token.colorBorder,
    defaultBorderColorDisabled: token.colorBorder,
    defaultHoverBg: token.colorBgContainer,
    defaultHoverColor: token.colorPrimaryHover,
    defaultHoverBorderColor: token.colorPrimaryHover,
    defaultActiveBg: token.colorBgContainer,
    defaultActiveColor: token.colorPrimaryActive,
    defaultActiveBorderColor: token.colorPrimaryActive,
    solidTextColor,
    contentFontSize,
    contentFontSizeSM,
    contentFontSizeLG,
    contentLineHeight,
    contentLineHeightSM,
    contentLineHeightLG,
    paddingBlock: Math.max(
      (token.controlHeight - contentFontSize * contentLineHeight) / 2 - token.lineWidth,
      0,
    ),
    paddingBlockSM: Math.max(
      (token.controlHeightSM - contentFontSizeSM * contentLineHeightSM) / 2 - token.lineWidth,
      0,
    ),
    paddingBlockLG: Math.max(
      (token.controlHeightLG - contentFontSizeLG * contentLineHeightLG) / 2 - token.lineWidth,
      0,
    ),
    defaultBgDisabled: token.colorBgContainerDisabled,
    dashedBgDisabled: token.colorBgContainerDisabled,
  };
}

/**
 * Button styles ported from antd v6.7.5 (`components/button/style/*`):
 * CSS-variable variant/color model, sizes/shapes, icon baseline fixes, focus
 * ring, loading state, disabled/ghost behavior and motion-reduction support.
 */
export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    iconCls,
    rootPrefixCls,
    fontWeight,
    opacityLoading,
    motionDurationMid,
    motionDurationSlow,
    motionEaseInOut,
    iconGap,
    lineWidth,
    lineType,
    controlHeight,
    controlHeightSM,
    controlHeightLG,
    borderRadius,
    borderRadiusSM,
    borderRadiusLG,
    contentFontSize,
    contentFontSizeSM,
    contentFontSizeLG,
    paddingInline,
    paddingInlineSM,
    paddingInlineLG,
    lineWidthFocus,
  } = token;

  const prefix = rootPrefixCls ?? 'ant';
  const varName = (name: string) => `--${prefix}-btn-${name}`;
  const varRef = (name: string) => `var(${varName(name)})`;

  const borderColorDisabled = token.borderColorDisabled ?? token.colorBorderDisabled;
  const onlyIconSize = token.onlyIconSize ?? 'inherit';
  const onlyIconSizeSM = token.onlyIconSizeSM ?? 'inherit';
  const onlyIconSizeLG = token.onlyIconSizeLG ?? 'inherit';
  const buttonPaddingHorizontal = token.buttonPaddingHorizontal ?? paddingInline;
  const buttonPaddingHorizontalSM = token.buttonPaddingHorizontalSM ?? paddingInlineSM;
  const buttonPaddingHorizontalLG = token.buttonPaddingHorizontalLG ?? paddingInlineLG;

  const sizeBase: CSSObject = {
    fontSize: contentFontSize,
    height: controlHeight,
    padding: `0 ${buttonPaddingHorizontal}px`,
    borderRadius,
  };

  const colorConfig = (values: Record<string, string>) => ({
    [varName('color-base')]: values.base,
    [varName('color-hover')]: values.hover,
    [varName('color-active')]: values.active,
    [varName('color-light')]: values.light,
    [varName('color-light-hover')]: values.lightHover,
    [varName('color-light-active')]: values.lightActive,
    [varName('shadow')]: values.shadow ?? 'none',
  });

  // Variant/color CSS variables ported from antd `style/variant.ts`.
  const root: CSSObject = {
    // ============================ Variables ============================
    [varName('border-width')]: `${lineWidth}px`,
    [varName('border-color')]: '#000',
    [varName('border-color-hover')]: varRef('border-color'),
    [varName('border-color-active')]: varRef('border-color'),
    [varName('border-color-disabled')]: varRef('border-color'),
    [varName('border-style')]: lineType,
    [varName('text-color')]: '#000',
    [varName('text-color-hover')]: varRef('text-color'),
    [varName('text-color-active')]: varRef('text-color'),
    [varName('text-color-disabled')]: varRef('text-color'),
    [varName('bg-color')]: '#ddd',
    [varName('bg-color-hover')]: varRef('bg-color'),
    [varName('bg-color-active')]: varRef('bg-color'),
    [varName('bg-color-disabled')]: token.colorBgContainerDisabled,
    [varName('bg-color-container')]: token.colorBgContainer,
    [varName('shadow')]: 'none',

    // ============================== Base ===============================
    outline: 'none',
    position: 'relative',
    display: 'inline-flex',
    gap: iconGap,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight,
    fontFamily: token.fontFamily,
    whiteSpace: 'nowrap',
    textAlign: 'center',
    backgroundImage: 'none',
    cursor: 'pointer',
    transition: ['color', 'background-color', 'border-color', 'box-shadow', 'opacity']
      .map((prop) => `${prop} ${motionDurationMid} ${motionEaseInOut}`)
      .join(','),
    userSelect: 'none',
    touchAction: 'manipulation',
    boxSizing: 'border-box',
    '&::before, &::after': {
      boxSizing: 'border-box',
    },
    '[class^="ant-btn"], [class*=" ant-btn"]': {
      boxSizing: 'border-box',
      '&::before, &::after': {
        boxSizing: 'border-box',
      },
    },
    ...genNoMotionStyle(),
    border: `${varRef('border-width')} ${varRef('border-style')} ${varRef('border-color')}`,
    color: varRef('text-color'),
    backgroundColor: varRef('bg-color'),
    ...sizeBase,

    '&:disabled > *': {
      pointerEvents: 'none',
    },
    '> a': {
      color: 'currentColor',
    },
    [`${componentCls}-icon > svg`]: resetIcon(),
    [`${componentCls}-icon`]: {
      display: 'inline-flex',
      alignItems: 'center',
      [iconCls]: {
        verticalAlign: 'middle',
        '&::before': {
          content: '"\\a0"',
          display: 'inline-block',
          width: 0,
        },
      },
    },

    // ============================= Shapes ==============================
    [`&${componentCls}-circle`]: {
      minWidth: controlHeight,
      paddingInline: 0,
      borderRadius: '50%',
    },
    [`&${componentCls}-round`]: {
      borderRadius: controlHeight,
      [`&:not(${componentCls}-icon-only)`]: {
        paddingInline: buttonPaddingHorizontal,
      },
    },
    [`&${componentCls}-icon-only`]: {
      width: controlHeight,
      paddingInline: 0,
      [iconCls]: { fontSize: onlyIconSize },
      [`&${componentCls}-compact-item`]: {
        flex: 'none',
      },
    },
    [`&${componentCls}-block`]: {
      width: '100%',
    },

    // ========================== Interaction ============================
    [`&:not(:disabled)`]: {
      '&:focus-visible': {
        outline: `${lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
        outlineOffset: 1,
        transition: ['outline-offset', 'outline'].map((prop) => `${prop} 0s`).join(','),
      },
    },
    [`&:not(:disabled):not(${componentCls}-disabled)`]: {
      '&:hover': {
        border: `${varRef('border-width')} ${varRef('border-style')} ${varRef('border-color-hover')}`,
        color: varRef('text-color-hover'),
        backgroundColor: varRef('bg-color-hover'),
      },
      '&:active': {
        border: `${varRef('border-width')} ${varRef('border-style')} ${varRef('border-color-active')}`,
        color: varRef('text-color-active'),
        backgroundColor: varRef('bg-color-active'),
      },
    },

    // ============================ Loading ==============================
    [`&${componentCls}-loading`]: {
      opacity: opacityLoading,
      cursor: 'default',
    },
    [`${componentCls}-loading-icon`]: {
      transition: ['width', 'opacity', 'margin']
        .map((prop) => `${prop} ${motionDurationSlow} ${motionEaseInOut}`)
        .join(','),
    },
    [`&:not(${componentCls}-icon-end)`]: {
      [`${componentCls}-loading-icon-motion`]: {
        '&-appear-start, &-enter-start, &-appear-prepare, &-enter-prepare': {
          marginInlineEnd: `calc(${iconGap}px * -1)`,
          opacity: 0,
        },
        '&-appear-active, &-enter-active': {
          marginInlineEnd: 0,
        },
        '&-leave-start': {
          marginInlineEnd: 0,
        },
        '&-leave-active': {
          marginInlineEnd: `calc(${iconGap}px * -1)`,
        },
      },
    },
    [`&${componentCls}-icon-end`]: {
      flexDirection: 'row-reverse',
      [`${componentCls}-loading-icon-motion`]: {
        '&-appear-start, &-enter-start, &-appear-prepare, &-enter-prepare': {
          marginInlineStart: `calc(${iconGap}px * -1)`,
          opacity: 0,
        },
        '&-appear-active, &-enter-active': {
          marginInlineStart: 0,
        },
        '&-leave-start': {
          marginInlineStart: 0,
        },
        '&-leave-active': {
          marginInlineStart: `calc(${iconGap}px * -1)`,
        },
      },
    },

    // =========================== Typography ============================
    [`&${componentCls}-two-chinese-chars::first-letter`]: {
      letterSpacing: '0.34em',
    },
    [`&${componentCls}-two-chinese-chars > *:not(${iconCls})`]: {
      marginInlineEnd: '-0.34em',
      letterSpacing: '0.34em',
    },

    // ============================ Variants =============================
    [`&${componentCls}-variant-solid`]: {
      [varName('solid-bg-color')]: varRef('color-base'),
      [varName('solid-bg-color-hover')]: varRef('color-hover'),
      [varName('solid-bg-color-active')]: varRef('color-active'),
      [varName('border-color')]: 'transparent',
      [varName('text-color')]: token.colorTextLightSolid,
      [varName('bg-color')]: varRef('solid-bg-color'),
      [varName('bg-color-hover')]: varRef('solid-bg-color-hover'),
      [varName('bg-color-active')]: varRef('solid-bg-color-active'),
      boxShadow: varRef('shadow'),
    },
    [`&${componentCls}-variant-outlined, &${componentCls}-variant-dashed`]: {
      [varName('border-color')]: varRef('color-base'),
      [varName('border-color-hover')]: varRef('color-hover'),
      [varName('border-color-active')]: varRef('color-active'),
      [varName('bg-color')]: varRef('bg-color-container'),
      [varName('text-color')]: varRef('color-base'),
      [varName('text-color-hover')]: varRef('color-hover'),
      [varName('text-color-active')]: varRef('color-active'),
      boxShadow: varRef('shadow'),
    },
    [`&${componentCls}-variant-dashed`]: {
      [varName('border-style')]: 'dashed',
      [varName('bg-color-disabled')]: token.dashedBgDisabled,
    },
    [`&${componentCls}-variant-filled`]: {
      [varName('border-color')]: 'transparent',
      [varName('text-color')]: varRef('color-base'),
      [varName('bg-color')]: varRef('color-light'),
      [varName('bg-color-hover')]: varRef('color-light-hover'),
      [varName('bg-color-active')]: varRef('color-light-active'),
    },
    [`&${componentCls}-variant-text, &${componentCls}-variant-link`]: {
      [varName('border-color')]: 'transparent',
      [varName('text-color')]: varRef('color-base'),
      [varName('text-color-hover')]: varRef('color-hover'),
      [varName('text-color-active')]: varRef('color-active'),
      [varName('bg-color')]: 'transparent',
      [varName('bg-color-hover')]: 'transparent',
      [varName('bg-color-active')]: 'transparent',
      [`&:disabled, &${componentCls}-disabled`]: {
        background: 'transparent',
        borderColor: 'transparent',
      },
    },
    [`&${componentCls}-variant-text`]: {
      [varName('bg-color-hover')]: varRef('color-light'),
      [varName('bg-color-active')]: varRef('color-light-active'),
    },
    [`&${componentCls}-variant-link`]: {
      [varName('color-base')]: token.colorLink,
      [varName('color-hover')]: token.colorLinkHover,
      [varName('color-active')]: token.colorLinkActive,
      [varName('bg-color-hover')]: token.linkHoverBg,
    },

    // ============================= Colors ==============================
    [`&${componentCls}-color-primary`]: {
      ...colorConfig({
        base: token.colorPrimary,
        hover: token.colorPrimaryHover,
        active: token.colorPrimaryActive,
        light: token.colorPrimaryBg,
        lightHover: token.colorPrimaryBgHover,
        lightActive: token.colorPrimaryBorder,
        shadow: token.primaryShadow,
      }),
      [`&${componentCls}-variant-solid`]: {
        [varName('text-color')]: token.primaryColor,
        [varName('text-color-hover')]: varRef('text-color'),
        [varName('text-color-active')]: varRef('text-color'),
      },
    },
    [`&${componentCls}-color-dangerous`]: {
      ...colorConfig({
        base: token.colorError,
        hover: token.colorErrorHover,
        active: token.colorErrorActive,
        light: token.colorErrorBg,
        lightHover: token.colorErrorBgFilledHover,
        lightActive: token.colorErrorBgActive,
        shadow: token.dangerShadow,
      }),
      [`&${componentCls}-variant-solid`]: {
        [varName('text-color')]: token.dangerColor,
        [varName('text-color-hover')]: varRef('text-color'),
        [varName('text-color-active')]: varRef('text-color'),
      },
    },
    [`&${componentCls}-color-default`]: {
      [varName('solid-bg-color')]: token.colorBgSolid,
      [varName('solid-bg-color-hover')]: token.colorBgSolidHover,
      [varName('solid-bg-color-active')]: token.colorBgSolidActive,
      [varName('color-base')]: token.defaultBorderColor,
      [varName('color-hover')]: token.defaultHoverBorderColor,
      [varName('color-active')]: token.defaultActiveBorderColor,
      [varName('color-light')]: token.colorFillTertiary,
      [varName('color-light-hover')]: token.colorFillSecondary,
      [varName('color-light-active')]: token.colorFill,
      [varName('text-color')]: token.defaultColor,
      [varName('text-color-hover')]: token.defaultHoverColor,
      [varName('text-color-active')]: token.defaultActiveColor,
      [varName('shadow')]: token.defaultShadow,
      [`&${componentCls}-variant-outlined`]: {
        [varName('bg-color-disabled')]: token.defaultBgDisabled,
      },
      [`&${componentCls}-variant-solid`]: {
        [varName('text-color')]: token.solidTextColor,
        [varName('text-color-hover')]: varRef('text-color'),
        [varName('text-color-active')]: varRef('text-color'),
      },
      [`&${componentCls}-variant-filled, &${componentCls}-variant-text`]: {
        [varName('text-color-hover')]: varRef('text-color'),
        [varName('text-color-active')]: varRef('text-color'),
      },
      [`&${componentCls}-variant-outlined, &${componentCls}-variant-dashed`]: {
        [varName('text-color')]: token.defaultColor,
        [varName('text-color-hover')]: token.defaultHoverColor,
        [varName('text-color-active')]: token.defaultActiveColor,
        [varName('bg-color-container')]: token.defaultBg,
        [varName('bg-color-hover')]: token.defaultHoverBg,
        [varName('bg-color-active')]: token.defaultActiveBg,
      },
      [`&${componentCls}-variant-text`]: {
        [varName('text-color')]: token.textTextColor,
        [varName('text-color-hover')]: token.textTextHoverColor,
        [varName('text-color-active')]: token.textTextActiveColor,
        [varName('bg-color-hover')]: token.textHoverBg,
      },
      [`&${componentCls}-background-ghost`]: {
        [`&${componentCls}-variant-outlined, &${componentCls}-variant-dashed`]: {
          [varName('text-color')]: token.defaultGhostColor,
          [varName('border-color')]: token.defaultGhostBorderColor,
        },
      },
    },
    ...Object.fromEntries(
      PresetColors.map((colorKey) => [
        `&${componentCls}-color-${colorKey}`,
        colorConfig({
          base: token[`${colorKey}6`],
          hover: token[`${colorKey}Hover`],
          active: token[`${colorKey}Active`],
          light: token[`${colorKey}1`],
          lightHover: token[`${colorKey}2`],
          lightActive: token[`${colorKey}3`],
          shadow: token[`${colorKey}ShadowColor`],
        }),
      ]),
    ),

    // ============================ Disabled =============================
    [`&:disabled, &${componentCls}-disabled`]: {
      cursor: 'not-allowed',
      borderColor: borderColorDisabled,
      background: varRef('bg-color-disabled'),
      color: token.colorTextDisabled,
      boxShadow: 'none',
    },

    // ============================= Ghost ===============================
    [`&${componentCls}-background-ghost`]: {
      [varName('bg-color')]: token.ghostBg,
      [varName('bg-color-hover')]: token.ghostBg,
      [varName('bg-color-active')]: token.ghostBg,
      [varName('shadow')]: 'none',
      [`&${componentCls}-variant-outlined, &${componentCls}-variant-dashed`]: {
        [varName('bg-color-hover')]: token.ghostBg,
        [varName('bg-color-active')]: token.ghostBg,
      },
    },
  };

  return {
    [componentCls]: root,
    [`${componentCls}-sm`]: {
      height: controlHeightSM,
      fontSize: contentFontSizeSM,
      padding: `0 ${buttonPaddingHorizontalSM}px`,
      borderRadius: borderRadiusSM,
      [`&${componentCls}-icon-only`]: {
        width: controlHeightSM,
        [iconCls]: { fontSize: onlyIconSizeSM },
      },
    },
    [`${componentCls}${componentCls}-circle${componentCls}-sm`]: {
      minWidth: controlHeightSM,
      paddingInline: 0,
      borderRadius: '50%',
    },
    [`${componentCls}${componentCls}-round${componentCls}-sm`]: {
      borderRadius: controlHeightSM,
      [`&:not(${componentCls}-icon-only)`]: {
        paddingInline: buttonPaddingHorizontalSM,
      },
    },
    [`${componentCls}-lg`]: {
      height: controlHeightLG,
      fontSize: contentFontSizeLG,
      padding: `0 ${buttonPaddingHorizontalLG}px`,
      borderRadius: borderRadiusLG,
      [`&${componentCls}-icon-only`]: {
        width: controlHeightLG,
        [iconCls]: { fontSize: onlyIconSizeLG },
      },
    },
    [`${componentCls}${componentCls}-circle${componentCls}-lg`]: {
      minWidth: controlHeightLG,
      paddingInline: 0,
      borderRadius: '50%',
    },
    [`${componentCls}${componentCls}-round${componentCls}-lg`]: {
      borderRadius: controlHeightLG,
      [`&:not(${componentCls}-icon-only)`]: {
        paddingInline: buttonPaddingHorizontalLG,
      },
    },
    [`${componentCls}-rtl`]: {
      direction: 'rtl',
    },
  };
}
