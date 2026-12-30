import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    colorBgLayout,
    colorBgContainer,
    colorText,
    colorBorderSecondary,
    fontSize,
    lineHeight,
    paddingLG,
    paddingXL,
  } = token;

  return {
    [componentCls]: {
      display: 'flex',
      flex: 'auto',
      flexDirection: 'column',
      minHeight: 0,
      background: colorBgLayout,
      boxSizing: 'border-box',

      [`&:has(> ${componentCls}-sider)`]: {
        flexDirection: 'row',
      },
      [`&${componentCls}-has-sider`]: {
        flexDirection: 'row',
      },

      [`${componentCls}-header`]: {
        display: 'flex',
        alignItems: 'center',
        height: 64,
        paddingInline: paddingXL,
        color: colorText,
        fontSize,
        lineHeight: `${64}px`,
        background: colorBgContainer,
        borderBottom: `${token.lineWidth}px solid ${colorBorderSecondary}`,
        boxSizing: 'border-box',
        flex: '0 0 auto',
      },
      [`${componentCls}-content`]: {
        flex: 'auto',
        minHeight: 0,
        color: colorText,
        fontSize,
        lineHeight,
      },
      [`${componentCls}-footer`]: {
        padding: `${paddingLG}px ${paddingXL}px`,
        color: token.colorTextTertiary,
        fontSize,
        background: colorBgLayout,
        flex: '0 0 auto',
      },
      [`${componentCls}-sider`]: {
        position: 'relative',
        minWidth: 0,
        background: '#001529',
        color: 'rgba(255,255,255,0.85)',
        transition: `all ${token.motionDurationMid} ${token.motionEaseInOut}, background ${token.motionDurationMid}`,
        flex: '0 0 auto',
        [`${componentCls}-sider-children`]: {
          height: '100%',
          marginTop: -0.1,
          paddingTop: 0.1,
        },
        [`${componentCls}-sider-trigger`]: {
          position: 'fixed',
          bottom: 0,
          zIndex: 1,
          height: 48,
          color: '#fff',
          lineHeight: '48px',
          textAlign: 'center',
          background: '#002140',
          cursor: 'pointer',
          transition: `all ${token.motionDurationMid}`,
          '&:hover': {
            background: '#003a73',
          },
        },
        [`&${componentCls}-sider-light`]: {
          background: colorBgContainer,
          color: colorText,
          [`${componentCls}-sider-trigger`]: {
            color: colorText,
            background: colorBgContainer,
            borderTop: `${token.lineWidth}px solid ${colorBorderSecondary}`,
            '&:hover': {
              background: token.colorFillTertiary,
            },
          },
        },
      },
    },
  };
}
