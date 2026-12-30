import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;
  return {
    [componentCls]: {
      display: 'flex',
      '&&-vertical': {
        flexDirection: 'column',
      },
      '&&-rtl': {
        direction: 'rtl',
      },
    },
  };
}
