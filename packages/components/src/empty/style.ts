import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, margin, marginXS, marginXL, fontSize, lineHeight } = token;
  const emptyImgHeight = token.controlHeightLG * 2.5;
  const emptyImgHeightMD = token.controlHeightLG;
  const emptyImgHeightSM = token.controlHeightLG * 0.875;

  return {
    [componentCls]: {
      marginInline: marginXS,
      fontSize,
      lineHeight,
      textAlign: 'center',

      [`${componentCls}-image`]: {
        height: emptyImgHeight,
        marginBottom: marginXS,
        opacity: token.opacityImage,
        img: { height: '100%' },
        svg: { maxWidth: '100%', height: '100%', margin: 'auto' },
      },
      [`${componentCls}-description`]: {
        color: token.colorTextDescription,
      },
      [`${componentCls}-footer`]: {
        marginTop: margin,
      },
      '&-normal': {
        marginBlock: marginXL,
        color: token.colorTextDescription,
        [`${componentCls}-description`]: {
          color: token.colorTextDescription,
        },
        [`${componentCls}-image`]: {
          height: emptyImgHeightMD,
        },
      },
      '&-small': {
        marginBlock: marginXS,
        color: token.colorTextDescription,
        [`${componentCls}-image`]: {
          height: emptyImgHeightSM,
        },
      },
      '&-rtl': {
        direction: 'rtl',
      },
    },
  };
}
