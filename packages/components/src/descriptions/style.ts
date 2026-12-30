import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    labelBg: token.colorFillAlter,
    labelColor: token.colorTextTertiary,
    titleColor: token.colorText,
    titleMarginBottom: token.fontSizeSM * token.lineHeightSM,
    itemPaddingBottom: token.padding,
    itemPaddingEnd: token.padding,
    colonMarginRight: token.marginXS,
    colonMarginLeft: token.marginXXS / 2,
    contentColor: token.colorText,
    extraColor: token.colorText,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;
  const pad = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);
  const border = `${token.lineWidth}px ${token.lineType} ${token.colorSplit}`;
  const rowSelector = `> ${componentCls}-view > table > tbody > ${componentCls}-row`;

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

      [`&${componentCls}-rtl`]: { direction: 'rtl' },

      [`${componentCls}-header`]: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: pad(token.titleMarginBottom),
      },
      [`${componentCls}-title`]: {
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        flex: 'auto',
        color: token.titleColor,
        fontWeight: token.fontWeightStrong,
        fontSize: token.fontSizeLG,
        lineHeight: token.lineHeightLG,
      },
      [`${componentCls}-extra`]: {
        marginInlineStart: 'auto',
        color: token.extraColor,
        fontSize: token.fontSize,
      },
      [`${componentCls}-view`]: {
        width: '100%',
        borderRadius: token.borderRadiusLG,
        table: {
          minWidth: '100%',
          tableLayout: 'fixed',
          borderCollapse: 'collapse',
        },
      },
      [rowSelector]: {
        '> th, > td': {
          paddingBottom: pad(token.itemPaddingBottom),
          paddingInlineEnd: pad(token.itemPaddingEnd),
        },
        '> th:last-child, > td:last-child': { paddingInlineEnd: 0 },
        '&:last-child': {
          borderBottom: 'none',
          '> th, > td': { paddingBottom: 0 },
        },
      },
      [`${componentCls}-item-label`]: {
        color: token.labelColor,
        fontWeight: 400,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        textAlign: 'start',
        '&::after': {
          content: '":"',
          position: 'relative',
          top: -0.5,
          marginInline: `${pad(token.colonMarginLeft)} ${pad(token.colonMarginRight)}`,
        },
        [`&${componentCls}-item-no-colon::after`]: { content: '""' },
      },
      [`${componentCls}-item-content`]: {
        display: 'table-cell',
        flex: 1,
        color: token.contentColor,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
      },
      [`${componentCls}-item`]: {
        paddingBottom: 0,
        verticalAlign: 'top',
        '&-container': {
          display: 'flex',
          [`> ${componentCls}-item-label`]: {
            display: 'inline-flex',
            alignItems: 'baseline',
          },
          [`> ${componentCls}-item-content`]: {
            display: 'inline-flex',
            alignItems: 'baseline',
            minWidth: '1em',
          },
        },
      },
      '&-medium': {
        [rowSelector]: {
          '> th, > td': { paddingBottom: token.paddingSM },
        },
      },
      '&-small': {
        [rowSelector]: {
          '> th, > td': { paddingBottom: token.paddingXS },
        },
      },
    },

    [`&${componentCls}-bordered`]: {
      [`> ${componentCls}-view`]: {
        border,
        '> table': { tableLayout: 'auto' },
        '> table > tbody >': {
          [`${componentCls}-row`]: {
            borderBottom: border,
            '&:first-child': {
              '> th:first-child, > td:first-child': { borderStartStartRadius: token.borderRadiusLG },
            },
            '&:last-child': {
              borderBottom: 'none',
              '> th:first-child, > td:first-child': { borderEndStartRadius: token.borderRadiusLG },
            },
            [`> ${componentCls}-item-label, > ${componentCls}-item-content`]: {
              padding: `${pad(token.padding)} ${pad(token.paddingLG)}`,
              borderInlineEnd: border,
              '&:last-child': { borderInlineEnd: 'none' },
            },
            [`> ${componentCls}-item-label`]: {
              color: token.colorTextSecondary,
              backgroundColor: token.labelBg,
              '&::after': { display: 'none' },
            },
          },
        },
      },
      [`&${componentCls}-medium`]: {
        [rowSelector]: {
          [`> ${componentCls}-item-label, > ${componentCls}-item-content`]: {
            padding: `${pad(token.paddingSM)} ${pad(token.paddingLG)}`,
          },
        },
      },
      [`&${componentCls}-small`]: {
        [rowSelector]: {
          [`> ${componentCls}-item-label, > ${componentCls}-item-content`]: {
            padding: `${pad(token.paddingXS)} ${pad(token.padding)}`,
          },
        },
      },
    },
  };
}
