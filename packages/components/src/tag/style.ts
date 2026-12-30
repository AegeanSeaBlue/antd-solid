import type { CSSObject } from '@antd-solid/cssinjs';
import { PresetColors } from '../theme/seed';
import type { AliasToken } from '../theme/interface';
import { getAsSolidColor, isBrightColor } from '../_util/color';

const STATUS_MAP: Array<[string, string, string]> = [
  ['success', 'Success', 'Success'],
  ['processing', 'Info', 'Info'],
  ['error', 'Error', 'Error'],
  ['warning', 'Warning', 'Warning'],
];

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    defaultBg: getAsSolidColor(token.colorFillTertiary, token.colorBgContainer),
    defaultColor: token.colorText,
    solidTextColor: isBrightColor(token.colorBgSolid, '#fff') ? '#000' : '#fff',
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, lineWidth, paddingXXS } = token;
  const tagFontSize = token.fontSizeSM;
  const tagLineHeight = `${token.lineHeightSM * tagFontSize}px`;
  const tagIconSize = token.fontSizeIcon - lineWidth * 2;
  const tagPaddingHorizontal = 8;
  const tagBorderlessBg = token.defaultBg;
  const paddingInline = tagPaddingHorizontal - lineWidth;
  const iconMarginInline = paddingXXS - lineWidth;

  const presetRules: CSSObject = {};
  for (const colorKey of PresetColors) {
    presetRules[`&${componentCls}-${colorKey}:not(${componentCls}-disabled)`] = {
      [`&${componentCls}-outlined`]: {
        backgroundColor: token[`${colorKey}1`],
        borderColor: token[`${colorKey}3`],
        color: token[`${colorKey}7`],
      },
      [`&${componentCls}-solid`]: {
        backgroundColor: token[`${colorKey}6`],
        borderColor: token[`${colorKey}6`],
        color: token.colorTextLightSolid,
      },
      [`&${componentCls}-filled`]: {
        backgroundColor: token[`${colorKey}1`],
        color: token[`${colorKey}7`],
      },
    };
  }

  const statusRules: CSSObject = {};
  for (const [status, capitalized, cssVarType] of STATUS_MAP) {
    statusRules[`${componentCls}-${status}:not(${componentCls}-disabled)`] = {
      [`&${componentCls}-outlined`]: {
        backgroundColor: token[`color${capitalized}Bg`],
        borderColor: token[`color${capitalized}Border`],
        color: token[`color${cssVarType}`],
      },
      [`&${componentCls}-solid`]: {
        backgroundColor: token[`color${cssVarType}`],
        borderColor: token[`color${cssVarType}`],
      },
      [`&${componentCls}-filled`]: {
        backgroundColor: token[`color${capitalized}Bg`],
        color: token[`color${cssVarType}`],
      },
    };
  }

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      display: 'inline-block',
      height: 'auto',
      paddingInline,
      fontFamily: token.fontFamily,
      fontSize: tagFontSize,
      lineHeight: tagLineHeight,
      whiteSpace: 'nowrap',
      backgroundColor: token.defaultBg,
      border: `${lineWidth}px ${token.lineType} ${token.colorBorder}`,
      borderRadius: token.borderRadiusSM,
      opacity: 1,
      transition: `all ${token.motionDurationMid}`,
      textAlign: 'start',
      position: 'relative',

      [`&${componentCls}-rtl`]: {
        direction: 'rtl',
      },
      '&, a, a:hover': {
        color: token.defaultColor,
      },

      [`${componentCls}-close-icon`]: {
        marginInlineStart: iconMarginInline,
        fontSize: tagIconSize,
        color: token.colorIcon,
        cursor: 'pointer',
        transition: `all ${token.motionDurationMid}`,
        '&:hover': {
          color: token.colorTextHeading,
        },
      },

      '&-checkable': {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        cursor: 'pointer',
        [`&:not(${componentCls}-checkable-checked):hover`]: {
          color: token.colorPrimary,
          backgroundColor: token.colorFillSecondary,
        },
        '&:active, &-checked': {
          color: token.colorTextLightSolid,
        },
        '&-checked': {
          backgroundColor: token.colorPrimary,
          '&:hover': {
            backgroundColor: token.colorPrimaryHover,
          },
        },
        '&:active': {
          backgroundColor: token.colorPrimaryActive,
        },
        '&-disabled': {
          cursor: 'not-allowed',
          [`&:not(${componentCls}-checkable-checked)`]: {
            color: token.colorTextDisabled,
            '&:hover': {
              backgroundColor: 'transparent',
            },
          },
          [`&${componentCls}-checkable-checked`]: {
            color: token.colorTextDisabled,
            backgroundColor: token.colorBgContainerDisabled,
          },
          '&:hover, &:active': {
            backgroundColor: token.colorBgContainerDisabled,
            color: token.colorTextDisabled,
          },
          [`&:not(${componentCls}-checkable-checked):hover`]: {
            color: token.colorTextDisabled,
          },
        },
        '&-group': {
          display: 'flex',
          flexWrap: 'wrap',
          gap: token.paddingXS,
        },
      },

      '&-hidden': {
        display: 'none',
      },

      '> svg': {
        display: 'inline-block',
        verticalAlign: 'middle',
        marginBlockEnd: '0.2em',
      },
      [`> ${token.iconCls} + span, > span + ${token.iconCls}, > svg + span, > span + svg`]: {
        marginInlineStart: paddingInline,
      },

      // Preset and status color palettes
      ...presetRules,
      ...statusRules,
    },

    [`&${componentCls}-solid`]: {
      borderColor: 'transparent',
      color: token.colorTextLightSolid,
      backgroundColor: token.colorBgSolid,
      [`&${componentCls}-default`]: {
        color: token.solidTextColor,
      },
    },

    [`${componentCls}-filled`]: {
      borderColor: 'transparent',
      backgroundColor: tagBorderlessBg,
    },

    [`&${componentCls}-disabled`]: {
      color: token.colorTextDisabled,
      cursor: 'not-allowed',
      backgroundColor: token.colorBgContainerDisabled,
      a: {
        cursor: 'not-allowed',
        pointerEvents: 'none',
        color: token.colorTextDisabled,
        '&:hover': {
          color: token.colorTextDisabled,
        },
      },
      'a&': {
        '&:hover, &:active': {
          color: token.colorTextDisabled,
        },
      },
      [`&${componentCls}-outlined`]: {
        borderColor: token.colorBorderDisabled,
      },
      [`&${componentCls}-solid, &${componentCls}-filled`]: {
        color: token.colorTextDisabled,
        [`${componentCls}-close-icon`]: {
          color: token.colorTextDisabled,
        },
      },
      [`${componentCls}-close-icon`]: {
        cursor: 'not-allowed',
        color: token.colorTextDisabled,
        '&:hover': {
          color: token.colorTextDisabled,
        },
      },
    },

    [`${componentCls}-checkable-group-disabled`]: {
      cursor: 'not-allowed',
    },
  };
}
