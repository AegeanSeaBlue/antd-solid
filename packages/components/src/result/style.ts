import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const { fontSizeHeading3, fontSize, paddingLG } = token;
  return {
    titleFontSize: fontSizeHeading3,
    subtitleFontSize: fontSize,
    iconFontSize: fontSizeHeading3 * 3,
    extraMargin: `${paddingLG}px 0 0 0`,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    iconCls,
    lineHeightHeading3,
    padding,
    paddingXL,
    paddingXS,
    paddingLG,
    marginXS,
    lineHeight,
  } = token;
  const imageWidth = 250;
  const imageHeight = 295;

  return {
    [componentCls]: {
      padding: `${paddingLG * 2}px ${paddingXL}px`,
      boxSizing: 'border-box',
      '&-rtl': {
        direction: 'rtl',
      },
    },
    [`${componentCls} ${componentCls}-image`]: {
      width: imageWidth,
      height: imageHeight,
      margin: 'auto',
    },
    [`${componentCls} ${componentCls}-icon`]: {
      marginBottom: paddingLG,
      textAlign: 'center',
      [`& > ${iconCls}`]: {
        fontSize: token.iconFontSize,
      },
    },
    [`${componentCls} ${componentCls}-title`]: {
      color: token.colorTextHeading,
      fontSize: token.titleFontSize,
      lineHeight: lineHeightHeading3,
      marginBlock: marginXS,
      textAlign: 'center',
    },
    [`${componentCls} ${componentCls}-subtitle`]: {
      color: token.colorTextDescription,
      fontSize: token.subtitleFontSize,
      lineHeight,
      textAlign: 'center',
    },
    [`${componentCls} ${componentCls}-body`]: {
      marginTop: paddingLG,
      padding: `${paddingLG}px ${padding * 2.5}px`,
      backgroundColor: token.colorFillAlter,
    },
    [`${componentCls} ${componentCls}-extra`]: {
      margin: token.extraMargin,
      textAlign: 'center',
      '& > *': {
        marginInlineEnd: paddingXS,
        '&:last-child': {
          marginInlineEnd: 0,
        },
      },
    },
    [`${componentCls}-success ${componentCls}-icon`]: {
      color: token.colorSuccess,
    },
    [`${componentCls}-error ${componentCls}-icon`]: {
      color: token.colorError,
    },
    [`${componentCls}-info ${componentCls}-icon`]: {
      color: token.colorInfo,
    },
    [`${componentCls}-warning ${componentCls}-icon`]: {
      color: token.colorWarning,
    },
  };
}
