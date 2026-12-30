import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    colorText,
    colorTextSecondary,
    colorTextDisabled,
    colorSuccess,
    colorWarning,
    colorError,
    colorLink,
    colorLinkHover,
    colorLinkActive,
    colorFillSecondary,
    fontFamilyCode,
    fontSize,
    fontSizeSM,
    fontSizeLG,
    fontSizeHeading1,
    fontSizeHeading2,
    fontSizeHeading3,
    fontSizeHeading4,
    fontSizeHeading5,
    lineHeight,
    lineHeightHeading1,
    lineHeightHeading2,
    lineHeightHeading3,
    lineHeightHeading4,
    lineHeightHeading5,
    fontWeightStrong,
    margin,
    marginBottom,
    marginXS,
    paddingXS,
    borderRadiusSM,
    colorBgContainerDisabled,
    colorBorderSecondary,
    motionDurationMid,
  } = token;

  const heading = (
    fontSizeValue: number,
    lineHeightValue: number,
  ): CSSObject => ({
    fontSize: fontSizeValue,
    lineHeight: lineHeightValue,
    fontWeight: fontWeightStrong,
    marginTop: 0,
    marginBottom: margin,
  });

  return {
    [componentCls]: {
      color: colorText,
      fontSize,
      lineHeight,
      wordBreak: 'break-word',
      wordWrap: 'break-word',
      margin: 0,
      padding: 0,
      fontVariant: 'tabular-nums',
      listStyle: 'none',
      display: 'block',

      '&-secondary': { color: colorTextSecondary },
      '&-success': { color: colorSuccess },
      '&-warning': { color: colorWarning },
      '&-danger': { color: colorError },
      '&-disabled': {
        color: colorTextDisabled,
        cursor: 'not-allowed',
        userSelect: 'none',
      },

      '&-strong': { fontWeight: fontWeightStrong },
      '&-italic': { fontStyle: 'italic' },
      '&-underline': { textDecoration: 'underline' },
      '&-delete': { textDecoration: 'line-through' },

      [`&${componentCls}-code`]: {
        margin: '0 0.2em',
        padding: '0.2em 0.4em 0.1em',
        fontSize: '85%',
        fontFamily: fontFamilyCode,
        background: colorFillSecondary,
        border: `1px solid ${colorBorderSecondary}`,
        borderRadius: borderRadiusSM,
      },
      [`&${componentCls}-mark`]: {
        padding: 0,
        backgroundColor: token.colorWarningBg,
        color: colorText,
      },
      [`&${componentCls}-keyboard`]: {
        margin: '0 0.2em',
        padding: '0.2em 0.4em 0.1em',
        fontSize: '85%',
        fontFamily: fontFamilyCode,
        background: colorFillSecondary,
        border: `1px solid ${colorBorderSecondary}`,
        borderRadius: borderRadiusSM,
        boxShadow: `inset 0 -1px 0 ${colorBorderSecondary}`,
      },

      [`&${componentCls}-link`]: {
        color: colorLink,
        textDecoration: token.linkDecoration,
        cursor: 'pointer',
        transition: `color ${motionDurationMid}`,
        '&:hover': {
          color: colorLinkHover,
          textDecoration: token.linkHoverDecoration,
        },
        '&:active': {
          color: colorLinkActive,
        },
        '&:focus-visible': {
          outline: `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
          outlineOffset: 1,
        },
      },

      [`&${componentCls}-ellipsis`]: {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        maxWidth: '100%',
      },
      [`&${componentCls}-ellipsis-multiple-line`]: {
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        whiteSpace: 'normal',
      },

      [`${componentCls}-copy, ${componentCls}-edit`]: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginInlineStart: marginXS,
        padding: 0,
        border: 0,
        background: 'transparent',
        color: colorTextSecondary,
        cursor: 'pointer',
        fontSize: fontSizeSM,
        verticalAlign: 'middle',
        transition: `color ${motionDurationMid}`,
        '&:hover': {
          color: colorText,
        },
      },
      [`${componentCls}-copy-success`]: {
        color: colorSuccess,
      },

      [`${componentCls}-edit-textarea`]: {
        width: '100%',
        minHeight: 32,
        padding: `${paddingXS}px ${paddingXS + 2}px`,
        fontSize,
        lineHeight,
        fontFamily: 'inherit',
        color: colorText,
        background: token.colorBgContainer,
        border: `${token.lineWidth}px solid ${token.colorPrimaryHover}`,
        borderRadius: borderRadiusSM,
        outline: 'none',
        boxShadow: `0 0 0 ${token.controlOutlineWidth}px ${token.controlOutline}`,
        resize: 'vertical',
      },
    },

    [`${componentCls}-title`]: {
      [`&${componentCls}-5`]: heading(fontSizeHeading5, lineHeightHeading5),
      [`&${componentCls}-4`]: heading(fontSizeHeading4, lineHeightHeading4),
      [`&${componentCls}-3`]: heading(fontSizeHeading3, lineHeightHeading3),
      [`&${componentCls}-2`]: heading(fontSizeHeading2, lineHeightHeading2),
      [`&${componentCls}-1`]: heading(fontSizeHeading1, lineHeightHeading1),
    },

    [`${componentCls}-paragraph`]: {
      marginBottom: marginBottom,
      fontSize,
      lineHeight,
    },

    [`${componentCls}-text`]: {
      fontSize,
      lineHeight,
    },

    // Keep a token reference for non-heading sizes used by future features.
    [`${componentCls}-compact`]: {
      fontSize: fontSizeLG,
      background: colorBgContainerDisabled,
    },
  };
}
