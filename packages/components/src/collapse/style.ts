import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const px = (n: number) => `${n}px`;
  return {
    headerPadding: `${px(token.paddingSM)} ${px(token.padding)}`,
    headerPaddingSM: `${px(token.paddingXS)} ${px(token.paddingSM)} ${px(token.paddingXS)} ${px(token.paddingXS)}`,
    headerPaddingLG: `${px(token.padding)} ${px(token.paddingLG)} ${px(token.padding)} ${px(token.padding)}`,
    headerBg: token.colorFillAlter,
    contentPadding: `${px(token.padding)} 16px`,
    contentPaddingSM: token.paddingSM,
    contentPaddingLG: token.paddingLG,
    contentBg: token.colorBgContainer,
    borderlessContentPadding: `${px(token.paddingXXS)} 16px ${px(token.padding)}`,
    borderlessContentBg: 'transparent',
    collapsePanelBorderRadius: token.borderRadiusLG,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;
  const border = `${token.lineWidth}px ${token.lineType} ${token.colorBorder}`;
  const radius = token.collapsePanelBorderRadius;
  const resetIcon = {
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
  } as CSSObject;

  const base: CSSObject = {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      backgroundColor: token.headerBg,
      border,
      borderRadius: radius,

      '&-rtl': { direction: 'rtl' },

      [`& > ${componentCls}-item`]: {
        borderBottom: border,
        '&:first-child': {
          [`&, & > ${componentCls}-header`]: {
            borderRadius: `${radius}px ${radius}px 0 0`,
          },
        },
        '&:last-child': {
          [`&, & > ${componentCls}-header`]: {
            borderRadius: `0 0 ${radius}px ${radius}px`,
          },
        },
        [`> ${componentCls}-header`]: {
          position: 'relative',
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'flex-start',
          padding: token.headerPadding,
          color: token.colorTextHeading,
          lineHeight: token.lineHeight,
          cursor: 'pointer',
          transition: `all ${token.motionDurationSlow}, visibility 0s`,
          [`> ${componentCls}-title`]: { flex: 'auto' },
          [`${componentCls}-expand-icon`]: {
            height: token.fontHeight,
            display: 'flex',
            alignItems: 'center',
            marginInlineEnd: token.marginSM,
          },
          [`${componentCls}-arrow`]: {
            ...resetIcon,
            fontSize: token.fontSizeIcon,
            transition: `transform ${token.motionDurationSlow}`,
            svg: { transition: `transform ${token.motionDurationSlow}` },
          },
          [`${componentCls}-title`]: {
            marginInlineEnd: 'auto',
            '> svg': {
              display: 'inline-block',
              verticalAlign: 'middle',
              marginBlockEnd: '0.2em',
            },
          },
        },
        [`> ${componentCls}-collapsible-header`]: {
          cursor: 'default',
          [`> ${componentCls}-title`]: { flex: 'none', cursor: 'pointer' },
          [`> ${componentCls}-expand-icon`]: { cursor: 'pointer' },
        },
        [`> ${componentCls}-collapsible-icon`]: {
          cursor: 'unset',
          [`> ${componentCls}-expand-icon`]: { cursor: 'pointer' },
        },
        [`> ${componentCls}-header.${componentCls}-collapsible-header`]: {
          cursor: 'default',
          [`> ${componentCls}-title`]: { flex: 'none', cursor: 'pointer' },
          [`${componentCls}-expand-icon`]: { cursor: 'pointer' },
        },
        [`> ${componentCls}-header.${componentCls}-collapsible-icon`]: {
          cursor: 'unset',
          [`${componentCls}-expand-icon`]: { cursor: 'pointer' },
        },
      },

      [`${componentCls}-panel`]: {
        color: token.colorText,
        backgroundColor: token.contentBg,
        borderTop: border,
        [`& > ${componentCls}-body`]: { padding: token.contentPadding },
        '&-hidden': { display: 'none' },
      },

      '&-small': {
        [`> ${componentCls}-item`]: {
          [`> ${componentCls}-header`]: {
            padding: token.headerPaddingSM,
            [`> ${componentCls}-expand-icon`]: {
              marginInlineStart: token.paddingSM - token.paddingXS,
            },
          },
          [`> ${componentCls}-panel > ${componentCls}-body`]: { padding: token.contentPaddingSM },
        },
      },
      '&-large': {
        [`> ${componentCls}-item`]: {
          fontSize: token.fontSizeLG,
          lineHeight: token.lineHeightLG,
          [`> ${componentCls}-header`]: {
            padding: token.headerPaddingLG,
            [`> ${componentCls}-expand-icon`]: {
              height: token.fontHeightLG,
              marginInlineStart: token.paddingLG - token.padding,
            },
          },
          [`> ${componentCls}-panel > ${componentCls}-body`]: { padding: token.contentPaddingLG },
        },
      },
      [`${componentCls}-item:last-child`]: {
        borderBottom: 0,
        [`> ${componentCls}-panel`]: {
          borderRadius: `0 0 ${radius}px ${radius}px`,
        },
      },
      [`& ${componentCls}-item-disabled > ${componentCls}-header`]: {
        '&, & > .arrow, & > *': {
          color: token.colorTextDisabled,
          cursor: 'not-allowed',
        },
      },
      [`&${componentCls}-icon-placement-end`]: {
        [`& > ${componentCls}-item`]: {
          [`> ${componentCls}-header`]: {
            [`${componentCls}-expand-icon`]: {
              order: 1,
              marginInlineEnd: 0,
              marginInlineStart: token.marginSM,
            },
          },
        },
      },
    },

    [`${componentCls}-borderless`]: {
      backgroundColor: token.headerBg,
      border: 0,
      [`> ${componentCls}-item`]: {
        borderBottom: `${token.lineWidth}px ${token.lineType} ${token.colorBorder}`,
      },
      [`> ${componentCls}-item:last-child, > ${componentCls}-item:last-child ${componentCls}-header`]: {
        borderRadius: 0,
      },
      [`> ${componentCls}-item:last-child`]: { borderBottom: 0 },
      [`> ${componentCls}-item > ${componentCls}-panel`]: {
        backgroundColor: token.borderlessContentBg,
        borderTop: 0,
      },
      [`> ${componentCls}-item > ${componentCls}-panel > ${componentCls}-body`]: {
        padding: token.borderlessContentPadding,
      },
    },

    [`${componentCls}-ghost`]: {
      backgroundColor: 'transparent',
      border: 0,
      [`> ${componentCls}-item`]: {
        borderBottom: 0,
        [`> ${componentCls}-panel`]: {
          backgroundColor: 'transparent',
          border: 0,
          [`> ${componentCls}-body`]: { paddingBlock: token.paddingSM },
        },
      },
    },

    [`${componentCls}-rtl`]: {
      [`> ${componentCls}-item > ${componentCls}-header ${componentCls}-arrow`]: {
        transform: 'rotate(180deg)',
      },
    },
  };

  return base;
}
