import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;
  const line = `${token.lineWidth}px ${token.lineType} ${token.colorSplit}`;

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      borderBlockStart: line,

      [`&${componentCls}-horizontal`]: {
        display: 'flex',
        clear: 'both',
        width: '100%',
        minWidth: '100%',
        margin: `${token.marginLG}px 0`,
      },
      [`&${componentCls}-vertical`]: {
        position: 'relative',
        top: '-0.06em',
        display: 'inline-block',
        height: '0.9em',
        marginInline: token.marginXS,
        marginBlock: 0,
        verticalAlign: 'middle',
        borderBlockStart: 0,
        borderInlineStart: line,
      },
      [`&${componentCls}-dashed`]: {
        borderStyle: 'dashed',
      },
      [`&${componentCls}-with-text`]: {
        display: 'flex',
        alignItems: 'center',
        margin: `${token.marginLG}px 0`,
        color: token.colorTextHeading,
        fontWeight: 500,
        fontSize: token.fontSizeLG,
        borderBlockStart: 0,
        '&::before, &::after': {
          content: '""',
          flex: 1,
          borderBlockStart: line,
        },
        [`&${componentCls}-dashed::before, &${componentCls}-dashed::after`]: {
          borderBlockStartStyle: 'dashed',
        },
        [`&${componentCls}-with-text-start`]: {
          '&::before': {
            flex: '0 0 5%',
          },
        },
        [`&${componentCls}-with-text-end`]: {
          '&::after': {
            flex: '0 0 5%',
          },
        },
      },
      [`&${componentCls}-with-text-left`]: {
        '&::before': { flex: '0 0 5%' },
      },
      [`&${componentCls}-with-text-right`]: {
        '&::after': { flex: '0 0 5%' },
      },
      [`&${componentCls}-plain`]: {
        color: token.colorText,
        fontWeight: 400,
        fontSize: token.fontSize,
      },
      [`${componentCls}-inner-text`]: {
        display: 'inline-block',
        paddingInline: token.padding,
      },
    },
  };
}
