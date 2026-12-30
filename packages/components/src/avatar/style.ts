import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    containerSize: token.controlHeight,
    containerSizeLG: token.controlHeightLG,
    containerSizeSM: token.controlHeightSM,
    textFontSize: token.fontSize,
    textFontSizeLG: token.fontSize,
    textFontSizeSM: token.fontSize,
    iconFontSize: Math.round((token.fontSizeLG + token.fontSizeXL) / 2),
    iconFontSizeLG: token.fontSizeHeading3,
    iconFontSizeSM: token.fontSize,
    groupSpace: token.marginXXS,
    groupOverlapping: -token.marginXS,
    groupBorderColor: token.colorBorderBg,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, iconCls, lineWidth, lineType } = token;
  const avatarSizeStyle = (
    size: number,
    fontSize: number,
    iconFontSize: number,
    radius: number,
  ): CSSObject => ({
    width: size,
    height: size,
    borderRadius: '50%',
    fontSize,
    [`&${componentCls}-square`]: { borderRadius: radius },
    [`&${componentCls}-icon`]: {
      fontSize: iconFontSize,
      [`> ${iconCls}`]: { margin: 0 },
    },
  });

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorTextLightSolid,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      position: 'relative',
      display: 'inline-flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textAlign: 'center',
      verticalAlign: 'middle',
      background: token.colorTextPlaceholder,
      border: `${lineWidth}px ${lineType} transparent`,
      '&-image': { background: 'transparent' },
      [`${token.antCls}-image-img`]: { display: 'block' },
      ...avatarSizeStyle(
        token.containerSize,
        token.textFontSize,
        token.iconFontSize,
        token.borderRadius,
      ),
      '&-lg': avatarSizeStyle(
        token.containerSizeLG,
        token.textFontSizeLG,
        token.iconFontSizeLG,
        token.borderRadiusLG,
      ),
      '&-sm': avatarSizeStyle(
        token.containerSizeSM,
        token.textFontSizeSM,
        token.iconFontSizeSM,
        token.borderRadiusSM,
      ),
      '> img': {
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      },
    },
    [`${componentCls}-group`]: {
      display: 'inline-flex',
      [componentCls]: { borderColor: token.groupBorderColor },
      '> *:not(:first-child)': { marginInlineStart: token.groupOverlapping },
    },
    [`${componentCls}-group-popover`]: {
      [`${componentCls} + ${componentCls}`]: { marginInlineStart: token.groupSpace },
    },
  };
}
