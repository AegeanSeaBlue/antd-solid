import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export const DotDuration = '--dot-duration';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const dotActiveWidth = 24;
  return {
    arrowSize: 16,
    arrowOffset: token.marginXS,
    dotWidth: 16,
    dotHeight: 3,
    dotGap: token.marginXXS,
    dotOffset: 12,
    dotWidthActive: dotActiveWidth,
    dotActiveWidth,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, antCls, prefixCls } = token;
  const arrowLength = token.arrowSize / Math.SQRT2;
  const arrowInset = (token.arrowSize - arrowLength) / 2;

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

      '.slick-slider': {
        position: 'relative',
        display: 'block',
        boxSizing: 'border-box',
        touchAction: 'pan-y',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        '.slick-track, .slick-list': {
          transform: 'translate3d(0, 0, 0)',
          touchAction: 'pan-y',
        },
      },
      '.slick-list': {
        position: 'relative',
        display: 'block',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        '&:focus': { outline: 'none' },
        '.slick-slide': {
          pointerEvents: 'none',
          [`input${antCls}-radio-input, input${antCls}-checkbox-input`]: { visibility: 'hidden' },
          '&.slick-active': {
            pointerEvents: 'auto',
            [`input${antCls}-radio-input, input${antCls}-checkbox-input`]: { visibility: 'visible' },
          },
          '> div > div': { verticalAlign: 'bottom' },
        },
      },
      '.slick-track': {
        position: 'relative',
        top: 0,
        insetInlineStart: 0,
        display: 'block',
        '&::before, &::after': { display: 'table', content: '""' },
        '&::after': { clear: 'both' },
      },
      '.slick-slide': {
        display: 'none',
        float: 'left',
        height: '100%',
        minHeight: 1,
        img: { display: 'block' },
      },
      '.slick-initialized .slick-slide': { display: 'block' },
      '.slick-vertical .slick-slide': { display: 'block', height: 'auto' },

      // Arrows
      '.slick-prev, .slick-next': {
        position: 'absolute',
        top: '50%',
        width: token.arrowSize,
        height: token.arrowSize,
        transform: 'translateY(-50%)',
        color: '#fff',
        opacity: 0.4,
        background: 'transparent',
        padding: 0,
        lineHeight: 0,
        border: 0,
        outline: 'none',
        cursor: 'pointer',
        zIndex: 1,
        transition: `opacity ${token.motionDurationSlow}`,
        '&:hover, &:focus': { opacity: 1 },
        '&.slick-disabled': { pointerEvents: 'none', opacity: 0 },
        '&::after': {
          boxSizing: 'border-box',
          position: 'absolute',
          top: arrowInset,
          insetInlineStart: arrowInset,
          display: 'inline-block',
          width: arrowLength,
          height: arrowLength,
          border: '0 solid currentcolor',
          borderInlineStartWidth: 2,
          borderBlockStartWidth: 2,
          borderRadius: 1,
          content: '""',
        },
      },
      '.slick-prev': {
        insetInlineStart: token.arrowOffset,
        '&::after': { transform: 'rotate(-45deg)' },
      },
      '.slick-next': {
        insetInlineEnd: token.arrowOffset,
        '&::after': { transform: 'rotate(135deg)' },
      },

      // Dots
      '.slick-dots': {
        position: 'absolute',
        insetInlineEnd: 0,
        bottom: 0,
        insetInlineStart: 0,
        zIndex: 15,
        display: 'flex !important',
        justifyContent: 'center',
        paddingInlineStart: 0,
        margin: 0,
        listStyle: 'none',
        '&-bottom': { bottom: token.dotOffset },
        '&-top': { top: token.dotOffset, bottom: 'auto' },
        li: {
          position: 'relative',
          display: 'inline-block',
          flex: '0 1 auto',
          boxSizing: 'content-box',
          width: token.dotWidth,
          height: token.dotHeight,
          marginInline: token.dotGap,
          padding: 0,
          textAlign: 'center',
          textIndent: -999,
          verticalAlign: 'top',
          transition: `all ${token.motionDurationSlow}`,
          borderRadius: token.dotHeight,
          overflow: 'hidden',
          '&::after': {
            display: 'block',
            position: 'absolute',
            top: 0,
            insetInlineStart: 0,
            width: 0,
            height: token.dotHeight,
            content: '""',
            background: 'transparent',
            borderRadius: token.dotHeight,
            opacity: 1,
            outline: 'none',
            cursor: 'pointer',
            overflow: 'hidden',
          },
          button: {
            position: 'relative',
            display: 'block',
            width: '100%',
            height: token.dotHeight,
            padding: 0,
            color: 'transparent',
            fontSize: 0,
            background: token.colorBgContainer,
            border: 0,
            borderRadius: token.dotHeight,
            outline: 'none',
            cursor: 'pointer',
            opacity: 0.2,
            transition: `all ${token.motionDurationSlow}`,
            overflow: 'hidden',
            '&:hover': { opacity: 0.75 },
            '&::after': {
              position: 'absolute',
              inset: -token.dotGap,
              content: '""',
            },
          },
          '&.slick-active': {
            width: token.dotActiveWidth,
            position: 'relative',
            '&:hover': { opacity: 1 },
            '&::after': {
              background: token.colorBgContainer,
              animationName: `${prefixCls}-dot-animation`,
              animationDuration: `var(${DotDuration})`,
              animationTimingFunction: 'ease-out',
              animationFillMode: 'forwards',
            },
          },
        },
      },
    },

    [`${componentCls}-vertical`]: {
      '.slick-prev, .slick-next': {
        insetInlineStart: '50%',
        marginBlockStart: 'unset',
        transform: 'translateX(-50%)',
      },
      '.slick-prev': {
        insetBlockStart: token.arrowOffset,
        insetInlineStart: '50%',
        '&::after': { transform: 'rotate(45deg)' },
      },
      '.slick-next': {
        insetBlockStart: 'auto',
        insetBlockEnd: token.arrowOffset,
        '&::after': { transform: 'rotate(-135deg)' },
      },
      '.slick-dots': {
        top: '50%',
        bottom: 'auto',
        flexDirection: 'column',
        width: token.dotHeight,
        height: 'auto',
        margin: 0,
        transform: 'translateY(-50%)',
        '&-start': { insetInlineEnd: 'auto', insetInlineStart: token.dotOffset },
        '&-end': { insetInlineEnd: token.dotOffset, insetInlineStart: 'auto' },
        li: {
          width: token.dotHeight,
          height: token.dotWidth,
          margin: `${token.marginXXS}px 0`,
          verticalAlign: 'baseline',
          button: { width: token.dotHeight, height: token.dotWidth },
          '&::after': { width: token.dotHeight, height: 0 },
          '&.slick-active': {
            width: token.dotHeight,
            height: token.dotActiveWidth,
            button: { width: token.dotHeight, height: token.dotActiveWidth },
            '&::after': {
              height: token.dotActiveWidth,
              animationName: `${prefixCls}-dot-vertical-animation`,
              animationDuration: `var(${DotDuration})`,
              animationTimingFunction: 'ease-out',
              animationFillMode: 'forwards',
            },
          },
        },
      },
    },

    [`${componentCls}-rtl`]: { direction: 'rtl' },

    [`@keyframes ${prefixCls}-dot-animation`]: {
      from: { width: 0 },
      to: { width: token.dotActiveWidth },
    },
    [`@keyframes ${prefixCls}-dot-vertical-animation`]: {
      from: { height: 0 },
      to: { height: token.dotActiveWidth },
    },
  };
}
