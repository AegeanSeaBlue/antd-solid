import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    headerBg: 'transparent',
    headerFontSize: token.fontSizeLG,
    headerFontSizeSM: token.fontSize,
    headerHeight: token.fontSizeLG * token.lineHeightLG + token.padding * 2,
    headerHeightSM: token.fontSize * token.lineHeight + token.paddingXS * 2,
    actionsBg: token.colorBgContainer,
    actionsLiMargin: `${token.paddingSM}px 0`,
    tabsMarginBottom: -token.padding - token.lineWidth,
    extraColor: token.colorText,
    bodyPaddingSM: 12,
    headerPaddingSM: 12,
    bodyPadding: token.paddingLG,
    headerPadding: token.paddingLG,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, antCls } = token;
  const cardShadow = token.boxShadowCard;
  const pad = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);
  const ellipsis = { overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' } as CSSObject;

  const head: CSSObject = {
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    minHeight: token.headerHeight,
    marginBottom: -1,
    padding: `0 ${pad(token.headerPadding)}`,
    color: token.colorTextHeading,
    fontWeight: token.fontWeightStrong,
    fontSize: token.headerFontSize,
    background: token.headerBg,
    borderBottom: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`,
    borderRadius: `${token.borderRadiusLG}px ${token.borderRadiusLG}px 0 0`,
    '&::before, &::after': { display: 'table', content: '""' },
    '&::after': { clear: 'both' },
    [`${componentCls}-head-wrapper`]: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
    },
    [`${componentCls}-head-title`]: {
      display: 'inline-block',
      flex: 1,
      ...ellipsis,
      [`> ${antCls}-typography`]: {
        insetInlineStart: 0,
        marginTop: 0,
        marginBottom: 0,
      },
    },
    [`${antCls}-tabs-top`]: {
      clear: 'both',
      marginBottom: token.tabsMarginBottom,
      color: token.colorText,
      fontWeight: 400,
      fontSize: token.fontSize,
    },
  };

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      position: 'relative',
      background: token.colorBgContainer,
      borderRadius: token.borderRadiusLG,
      [`&:not(${componentCls}-bordered)`]: {
        boxShadow: token.boxShadowTertiary,
      },
      [`${componentCls}-head`]: head,
      [`${componentCls}-extra`]: {
        marginInlineStart: 'auto',
        color: token.extraColor,
        fontWeight: 400,
        fontSize: token.fontSize,
      },
      [`${componentCls}-body`]: {
        padding: pad(token.bodyPadding),
        borderRadius: `0 0 ${pad(token.borderRadiusLG)} ${pad(token.borderRadiusLG)}`,
        '&:first-child': {
          borderStartStartRadius: token.borderRadiusLG,
          borderStartEndRadius: token.borderRadiusLG,
        },
        '&:not(:last-child)': {
          borderEndStartRadius: 0,
          borderEndEndRadius: 0,
        },
      },
      [`${componentCls}-grid`]: {
        width: '33.33%',
        padding: token.paddingLG,
        border: 0,
        borderRadius: 0,
        boxShadow: [
          `${token.lineWidth}px 0 0 0 ${token.colorBorderSecondary}`,
          `0 ${token.lineWidth}px 0 0 ${token.colorBorderSecondary}`,
          `${token.lineWidth}px ${token.lineWidth}px 0 0 ${token.colorBorderSecondary}`,
          `${token.lineWidth}px 0 0 0 ${token.colorBorderSecondary} inset`,
          `0 ${token.lineWidth}px 0 0 ${token.colorBorderSecondary} inset`,
        ].join(', '),
        transition: `all ${token.motionDurationMid}`,
        '&-hoverable:hover': {
          position: 'relative',
          zIndex: 1,
          boxShadow: cardShadow,
        },
      },
      [`${componentCls}-cover`]: {
        '> *': {
          display: 'block',
          width: '100%',
          borderRadius: `${token.borderRadiusLG}px ${token.borderRadiusLG}px 0 0`,
        },
      },
      [`${componentCls}-actions`]: {
        margin: 0,
        padding: 0,
        listStyle: 'none',
        background: token.actionsBg,
        borderTop: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`,
        display: 'flex',
        borderRadius: `0 0 ${token.borderRadiusLG}px ${token.borderRadiusLG}px`,
        '&::before, &::after': { display: 'table', content: '""' },
        '&::after': { clear: 'both' },
        '& > li': {
          margin: token.actionsLiMargin,
          color: token.colorTextDescription,
          textAlign: 'center',
          '> span': {
            position: 'relative',
            display: 'block',
            minWidth: token.fontSize * 2,
            fontSize: token.fontSize,
            lineHeight: token.lineHeight,
            cursor: 'pointer',
            '&:hover': {
              color: token.colorPrimary,
              transition: `color ${token.motionDurationMid}`,
            },
            [`a:not(${antCls}-btn), > .anticon`]: {
              display: 'inline-block',
              width: '100%',
              color: token.colorIcon,
              lineHeight: pad(token.fontHeight),
              transition: `color ${token.motionDurationMid}`,
              '&:hover': { color: token.colorPrimary },
            },
            '> .anticon': {
              fontSize: token.fontSize,
              lineHeight: `${Math.round(token.fontSize * token.lineHeight)}px`,
            },
          },
          '&:not(:last-child)': {
            borderInlineEnd: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`,
          },
        },
      },
      [`${componentCls}-meta`]: {
        margin: `${-token.marginXXS}px 0`,
        display: 'flex',
        '&::before, &::after': { display: 'table', content: '""' },
        '&::after': { clear: 'both' },
        [`${componentCls}-meta-avatar`]: {
          paddingInlineEnd: token.padding,
        },
        [`${componentCls}-meta-section`]: {
          overflow: 'hidden',
          flex: 1,
          '> div:not(:last-child)': { marginBottom: token.marginXS },
        },
        [`${componentCls}-meta-title`]: {
          color: token.colorTextHeading,
          fontWeight: token.fontWeightStrong,
          fontSize: token.fontSizeLG,
          ...ellipsis,
        },
        [`${componentCls}-meta-description`]: {
          color: token.colorTextDescription,
        },
      },
    },

    [`${componentCls}-bordered`]: {
      border: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`,
      [`${componentCls}-cover`]: {
        marginTop: -1,
        marginInlineStart: -1,
        marginInlineEnd: -1,
      },
    },
    [`${componentCls}-hoverable`]: {
      cursor: 'pointer',
      transition: [`box-shadow`, `border-color`]
        .map((prop) => `${prop} ${token.motionDurationMid}`)
        .join(', '),
      '&:hover': {
        borderColor: 'transparent',
        boxShadow: cardShadow,
      },
    },
    [`${componentCls}-contain-grid`]: {
      borderRadius: `${token.borderRadiusLG}px ${token.borderRadiusLG}px 0 0`,
      [`&:not(:has(> ${componentCls}-head))`]: { borderRadius: 0 },
      [`${componentCls}-body`]: {
        display: 'flex',
        flexWrap: 'wrap',
      },
      [`&:not(${componentCls}-loading) ${componentCls}-body`]: {
        marginBlockStart: -token.lineWidth,
        marginInlineStart: -token.lineWidth,
        padding: 0,
      },
    },
    [`${componentCls}-contain-tabs`]: {
      [`> div${componentCls}-head`]: {
        minHeight: 0,
        [`${componentCls}-head-title, ${componentCls}-extra`]: {
          paddingTop: token.padding,
        },
      },
    },
    [`${componentCls}-type-inner`]: {
      [`${componentCls}-head`]: {
        padding: `0 ${pad(token.headerPadding)}`,
        background: token.colorFillAlter,
        [`${componentCls}-head-title`]: { fontSize: token.fontSize },
      },
      [`${componentCls}-body`]: {
        padding: `${token.padding}px ${pad(token.bodyPadding)}`,
      },
    },
    [`${componentCls}-loading`]: {
      overflow: 'hidden',
      [`${componentCls}-body`]: { userSelect: 'none' },
      [`${componentCls}-loading-block`]: { display: 'flex', flexDirection: 'column', gap: token.marginSM },
      [`${componentCls}-loading-block-item`]: {
        height: token.controlHeight * 0.5,
        background: token.colorFillSecondary,
        borderRadius: token.borderRadiusSM,
        animation: `antCardLoading 1.4s ease infinite`,
      },
    },
    '@keyframes antCardLoading': {
      '0%': { opacity: 1 },
      '50%': { opacity: 0.4 },
      '100%': { opacity: 1 },
    },
    [`${componentCls}-rtl`]: { direction: 'rtl' },

    // Small size
    [`${componentCls}-small`]: {
      [`> ${componentCls}-head`]: {
        minHeight: token.headerHeightSM,
        padding: `0 ${pad(token.headerPaddingSM)}`,
        fontSize: token.headerFontSizeSM,
        [`> ${componentCls}-head-wrapper`]: {
          [`> ${componentCls}-extra`]: { fontSize: token.fontSize },
        },
      },
      [`> ${componentCls}-body`]: {
        padding: pad(token.bodyPaddingSM),
      },
    },
    [`${componentCls}-small${componentCls}-contain-tabs`]: {
      [`> ${componentCls}-head`]: {
        [`${componentCls}-head-title, ${componentCls}-extra`]: {
          paddingTop: 0,
          display: 'flex',
          alignItems: 'center',
        },
      },
    },
  };
}
