import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    contentHeight: 400,
    dotSize: token.controlHeightLG / 2,
    dotSizeSM: token.controlHeightLG * 0.35,
    dotSizeLG: token.controlHeight,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, rootPrefixCls } = token;
  const sectionCls = `${componentCls}-section`;
  const varName = (name: string) => `--${rootPrefixCls}-spin-${name}`;
  const varRef = (name: string) => `var(${varName(name)})`;

  return {
    '@keyframes antSpinMove': {
      to: {
        opacity: 1,
      },
    },
    '@keyframes antRotate': {
      to: {
        transform: 'rotate(405deg)',
      },
    },
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      position: 'relative',
      [varName('dot-holder-size')]: token.dotSize,
      [varName('dot-item-size')]: `calc((${varRef('dot-holder-size')} - ${token.marginXXS}px / 2) / 2)`,
      '&-rtl': {
        direction: 'rtl',
      },
      [`&${sectionCls}, > ${sectionCls}`]: {
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        gap: token.paddingSM,
        color: token.colorPrimary,
      },
      [`&${sectionCls}`]: {
        display: 'inline-flex',
      },
      [`> ${sectionCls}`]: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1,
      },
      [`${componentCls}-description`]: {
        fontSize: token.fontSize,
        lineHeight: 1,
      },
      [`${componentCls}-container`]: {
        position: 'relative',
        transition: `opacity ${token.motionDurationSlow}`,
        '&::after': {
          position: 'absolute',
          top: 0,
          insetInlineEnd: 0,
          bottom: 0,
          insetInlineStart: 0,
          zIndex: 10,
          width: '100%',
          height: '100%',
          background: token.colorBgContainer,
          opacity: 0,
          transition: `all ${token.motionDurationSlow}`,
          content: '""',
          pointerEvents: 'none',
        },
      },
      '&-spinning': {
        [`${componentCls}-description`]: {
          textShadow: `0 0 5px ${token.colorBgContainer}`,
        },
        [`${componentCls}-container`]: {
          clear: 'both',
          opacity: 0.5,
          userSelect: 'none',
          pointerEvents: 'none',
          '&::after': {
            opacity: 0.4,
            pointerEvents: 'auto',
          },
        },
      },
      '&-fullscreen': {
        position: 'fixed',
        inset: 0,
        backgroundColor: token.colorBgMask,
        zIndex: token.zIndexPopupBase,
        opacity: 0,
        pointerEvents: 'none',
        transition: `all ${token.motionDurationMid}`,
        [`&${componentCls}-spinning`]: {
          opacity: 1,
          pointerEvents: 'auto',
        },
        [`> ${sectionCls}`]: {
          color: token.colorWhite,
          [`${componentCls}-description`]: {
            color: token.colorTextLightSolid,
          },
        },
      },
      [`${componentCls}-dot`]: {
        '&-holder': {
          width: '1em',
          height: '1em',
          fontSize: varRef('dot-holder-size'),
          display: 'inline-block',
          transition: `transform ${token.motionDurationSlow} ease, opacity ${token.motionDurationSlow} ease`,
          transformOrigin: '50% 50%',
          lineHeight: 1,
          '&-hidden': {
            transform: 'scale(0.3)',
            opacity: 0,
          },
        },
        position: 'relative',
        display: 'inline-block',
        fontSize: varRef('dot-holder-size'),
        width: '1em',
        height: '1em',
        '&-spin': {
          transform: 'rotate(45deg)',
          animationName: 'antRotate',
          animationDuration: '1.2s',
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
        },
        '&-item': {
          position: 'absolute',
          display: 'block',
          width: varRef('dot-item-size'),
          height: varRef('dot-item-size'),
          background: 'currentColor',
          borderRadius: '100%',
          transform: 'scale(0.75)',
          transformOrigin: '50% 50%',
          opacity: 0.3,
          animationName: 'antSpinMove',
          animationDuration: '1s',
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
          animationDirection: 'alternate',
          '&:nth-child(1)': {
            top: 0,
            insetInlineStart: 0,
            animationDelay: '0s',
          },
          '&:nth-child(2)': {
            top: 0,
            insetInlineEnd: 0,
            animationDelay: '0.4s',
          },
          '&:nth-child(3)': {
            insetInlineEnd: 0,
            bottom: 0,
            animationDelay: '0.8s',
          },
          '&:nth-child(4)': {
            bottom: 0,
            insetInlineStart: 0,
            animationDelay: '1.2s',
          },
        },
        '&-progress': {
          position: 'absolute',
          left: '50%',
          top: 0,
          transform: 'translateX(-50%)',
        },
        '&-circle': {
          strokeLinecap: 'round',
          transition:
            'stroke-dashoffset 0.3s ease, stroke-dasharray 0.3s ease, stroke 0.3s ease, stroke-width 0.3s ease, opacity 0.3s ease',
          fillOpacity: 0,
          stroke: 'currentcolor',
        },
        '&-circle-bg': {
          stroke: token.colorFillSecondary,
        },
      },
      '&-sm': {
        [varName('dot-holder-size')]: token.dotSizeSM,
      },
      '&-lg': {
        [varName('dot-holder-size')]: token.dotSizeLG,
      },
    },
  };
}
