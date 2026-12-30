import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;

  return {
    [componentCls]: {
      display: 'inline-flex',
      '&&-vertical': {
        flexDirection: 'column',
      },
      '&&-align-center': {
        alignItems: 'center',
      },
      '&&-align-start': {
        alignItems: 'flex-start',
      },
      '&&-align-end': {
        alignItems: 'flex-end',
      },
      '&&-align-baseline': {
        alignItems: 'baseline',
      },
      '&&-wrap': {
        flexWrap: 'wrap',
      },
      [`${componentCls}-item`]: {
        minWidth: 0,
        '&:empty': {
          display: 'none',
        },
      },
      [`${componentCls}-split`]: {
        display: 'inline-flex',
        alignItems: 'center',
      },
    },
  };
}
