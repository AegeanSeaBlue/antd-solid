import { unit, type CSSObject } from '@antd-solid/cssinjs';
import { genStyleHooks, type StyleToken } from '../_cssinjs';

function genGridRowStyle(token: StyleToken): CSSObject {
  const { componentCls } = token;
  return {
    [componentCls]: {
      display: 'flex',
      flexFlow: 'row wrap',
      minWidth: 0,
      '&::before, &::after': {
        display: 'flex',
      },
      '&-no-wrap': {
        flexWrap: 'nowrap',
      },
      '&-start': {
        justifyContent: 'flex-start',
      },
      '&-center': {
        justifyContent: 'center',
      },
      '&-end': {
        justifyContent: 'flex-end',
      },
      '&-space-between': {
        justifyContent: 'space-between',
      },
      '&-space-around': {
        justifyContent: 'space-around',
      },
      '&-space-evenly': {
        justifyContent: 'space-evenly',
      },
      '&-top': {
        alignItems: 'flex-start',
      },
      '&-middle': {
        alignItems: 'center',
      },
      '&-bottom': {
        alignItems: 'flex-end',
      },
    },
  };
}

function genGridColStyle(token: StyleToken): CSSObject {
  const { componentCls } = token;
  return {
    [componentCls]: {
      position: 'relative',
      maxWidth: '100%',
      // Prevent columns from collapsing when empty
      minHeight: 1,
    },
  };
}

function genLoopGridColumnsNested(token: StyleToken, sizeCls: string): CSSObject {
  const { gridColumns = 24, rootPrefixCls } = token;
  const gridVarName = (name: string) => `--${rootPrefixCls}-grid-${name}`;
  const gridVarRef = (name: string) => `var(${gridVarName(name)})`;
  const colVarRef = (name: string) => `var(--${rootPrefixCls}-col-${name})`;
  const style: CSSObject = {};

  for (let i = gridColumns; i >= 0; i--) {
    if (i === 0) {
      style[`&${sizeCls}-${i}`] = { display: 'none' };
      style[`&-push-${i}`] = { insetInlineStart: 'auto' };
      style[`&-pull-${i}`] = { insetInlineEnd: 'auto' };
      style[`&${sizeCls}-push-${i}`] = { insetInlineStart: 'auto' };
      style[`&${sizeCls}-pull-${i}`] = { insetInlineEnd: 'auto' };
      style[`&${sizeCls}-offset-${i}`] = { marginInlineStart: 0 };
      style[`&${sizeCls}-order-${i}`] = { order: 0 };
    } else {
      const percent = (i / gridColumns) * 100;
      style[`&${sizeCls}-${i}`] = [
        {
          [gridVarName('display')]: 'block',
          display: 'block',
        },
        {
          display: gridVarRef('display'),
          flex: `0 0 ${percent}%`,
          maxWidth: `${percent}%`,
        },
      ];
      style[`&${sizeCls}-push-${i}`] = {
        insetInlineStart: `${percent}%`,
      };
      style[`&${sizeCls}-pull-${i}`] = {
        insetInlineEnd: `${percent}%`,
      };
      style[`&${sizeCls}-offset-${i}`] = {
        marginInlineStart: `${percent}%`,
      };
      style[`&${sizeCls}-order-${i}`] = {
        order: i,
      };
    }
  }
  style[`&${sizeCls}-flex`] = {
    flex: colVarRef(`${sizeCls.replace(/-/, '')}-flex`),
  };
  return style;
}

function genGridColFullStyle(token: StyleToken): CSSObject {
  const { componentCls } = token;
  const gridMediaSizesMap: Record<string, number> = {
    xs: token.screenXSMin,
    sm: token.screenSMMin,
    md: token.screenMDMin,
    lg: token.screenLGMin,
    xl: token.screenXLMin,
    xxl: token.screenXXLMin,
    xxxl: token.screenXXXLMin,
  };
  const base: CSSObject = {
    ...genLoopGridColumnsNested(token, ''),
    ...genLoopGridColumnsNested(token, '-xs'),
  };

  for (const key of Object.keys(gridMediaSizesMap)) {
    if (key === 'xs') continue;
    base[`@media (min-width: ${unit(gridMediaSizesMap[key])})`] = genLoopGridColumnsNested(token, `-${key}`);
  }

  return {
    [componentCls]: {
      ...(genGridColStyle(token)[componentCls] as CSSObject),
      ...base,
    },
  };
}

export const useGridRowStyle = genStyleHooks('Grid', genGridRowStyle, {
  prefixName: 'row',
  prepareComponentToken: () => ({}),
});

export const useGridColStyle = genStyleHooks(
  'Grid',
  genGridColFullStyle,
  {
    prefixName: 'col',
    prepareComponentToken: () => ({ gridColumns: 24 }),
  },
);
