import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export const LineStrokeColorVar = '--progress-line-stroke-color';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  return {
    circleTextColor: token.colorText,
    defaultColor: token.colorInfo,
    remainingColor: token.colorFillSecondary,
    lineBorderRadius: 100,
    circleTextFontSize: '1em',
    circleIconFontSize: `${token.fontSize / token.fontSizeSM}em`,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const progressCls = token.componentCls;
  const iconPrefixCls = token.iconCls;
  const progressStepMarginInlineEnd = token.marginXXS / 2;
  const progressStepMinWidth = progressStepMarginInlineEnd;
  const progressActiveMotionDuration = '2.4s';

  const baseStyle: CSSObject = {
    [progressCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      display: 'inline-flex',
      '&-rtl': {
        direction: 'rtl',
      },
      [`${progressCls}-indicator`]: {
        color: token.colorText,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
        wordBreak: 'normal',
        [iconPrefixCls]: {
          fontSize: token.fontSize,
        },
      },
      [`&${progressCls}-status-exception`]: {
        [`${progressCls}-indicator`]: {
          color: token.colorError,
        },
      },
      [`&${progressCls}-status-success`]: {
        [`${progressCls}-indicator`]: {
          color: token.colorSuccess,
        },
      },
    },
  };

  const lineStyle: CSSObject = {
    [`${progressCls}-line`]: {
      position: 'relative',
      width: '100%',
      fontSize: token.fontSize,
      [`${progressCls}-body`]: {
        display: 'inline-flex',
        alignItems: 'center',
        width: '100%',
        gap: token.marginXS,
      },
      [`${progressCls}-rail`]: {
        flex: 'auto',
        background: token.remainingColor,
        borderRadius: token.lineBorderRadius,
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
      },
      [`&${progressCls}-status-active`]: {
        [`${progressCls}-track:after`]: {
          content: '""',
          position: 'absolute',
          inset: 0,
          backgroundColor: token.colorBgContainer,
          borderRadius: 'inherit',
          opacity: 0,
          animationName: 'antProgressLTRActive',
          animationDuration: progressActiveMotionDuration,
          animationTimingFunction: token.motionEaseOutQuint,
          animationIterationCount: 'infinite',
        },
        [`&${progressCls}-rtl ${progressCls}-track:after`]: {
          animationName: 'antProgressRTLActive',
        },
      },
      [`${progressCls}-track`]: {
        position: 'absolute',
        insetInlineStart: 0,
        insetBlock: 0,
        borderRadius: 'inherit',
        background: token.defaultColor,
        transition: `all ${token.motionDurationSlow} ${token.motionEaseInOutCirc}`,
        minWidth: 'max-content',
        display: 'flex',
        alignItems: 'center',
        '&-success': {
          background: token.colorSuccess,
        },
      },
      [`&${progressCls}-status-exception`]: {
        [`${progressCls}-track`]: {
          background: token.colorError,
        },
      },
      [`&${progressCls}-status-success`]: {
        [`${progressCls}-track`]: {
          background: token.colorSuccess,
        },
      },
      [`${progressCls}-indicator-outer`]: {
        [`&${progressCls}-indicator-start`]: {
          order: -1,
        },
      },
      [`${progressCls}-body-layout-bottom`]: {
        flexDirection: 'column',
        alignItems: 'center',
        gap: token.marginXXS,
      },
      [`${progressCls}-indicator${progressCls}-indicator-inner`]: {
        color: token.colorWhite,
        paddingInline: token.paddingXXS,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        [`&${progressCls}-indicator-end`]: {
          justifyContent: 'end',
        },
        [`&${progressCls}-indicator-start`]: {
          justifyContent: 'start',
        },
        [`&${progressCls}-indicator-bright`]: {
          color: 'rgba(0, 0, 0, 0.45)',
        },
      },
    },
  };

  const circleStyle: CSSObject = {
    [`${progressCls}-circle`]: {
      [`${progressCls}-circle-rail`]: {
        stroke: token.remainingColor,
      },
      [`${progressCls}-body:not(${progressCls}-circle-gradient)`]: {
        [`${progressCls}-circle-path`]: {
          stroke: token.defaultColor,
        },
      },
      [`${progressCls}-body`]: {
        position: 'relative',
        lineHeight: 1,
        backgroundColor: 'transparent',
      },
      [`${progressCls}-indicator`]: {
        position: 'absolute',
        insetBlockStart: '50%',
        insetInlineStart: 0,
        width: '100%',
        margin: 0,
        padding: 0,
        color: token.circleTextColor,
        fontSize: token.circleTextFontSize,
        lineHeight: 1,
        whiteSpace: 'normal',
        textAlign: 'center',
        transform: 'translateY(-50%)',
        [iconPrefixCls]: {
          fontSize: token.circleIconFontSize,
        },
      },
      [`&${progressCls}-status-exception`]: {
        [`${progressCls}-body:not(${progressCls}-circle-gradient)`]: {
          [`${progressCls}-circle-path`]: {
            stroke: token.colorError,
          },
        },
      },
      [`&${progressCls}-status-success`]: {
        [`${progressCls}-body:not(${progressCls}-circle-gradient)`]: {
          [`${progressCls}-circle-path`]: {
            stroke: token.colorSuccess,
          },
        },
      },
    },
    [`${progressCls}-inline-circle`]: {
      lineHeight: 1,
    },
  };

  const stepStyle: CSSObject = {
    [progressCls]: {
      [`${progressCls}-steps`]: {
        display: 'inline-block',
        '&-body': {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: progressStepMarginInlineEnd,
          [`${progressCls}-indicator`]: {
            marginInlineStart: token.marginXS,
          },
        },
        '&-item': {
          flexShrink: 0,
          minWidth: progressStepMinWidth,
          backgroundColor: token.remainingColor,
          transition: `all ${token.motionDurationSlow}`,
          '&-active': {
            backgroundColor: token.defaultColor,
          },
        },
      },
    },
  };

  const smallLineStyle: CSSObject = {
    [progressCls]: {
      [`${progressCls}-small&-line, ${progressCls}-small&-line ${progressCls}-indicator ${iconPrefixCls}`]: {
        fontSize: token.fontSizeSM,
      },
    },
  };

  const keyframes: CSSObject = {
    '@keyframes antProgressLTRActive': {
      '0%': {
        transform: 'translateX(-100%) scaleX(0)',
        opacity: 0.1,
      },
      '20%': {
        transform: 'translateX(-100%) scaleX(0)',
        opacity: 0.5,
      },
      to: {
        transform: 'translateX(0) scaleX(1)',
        opacity: 0,
      },
    },
    '@keyframes antProgressRTLActive': {
      '0%': {
        transform: 'translateX(100%) scaleX(0)',
        opacity: 0.1,
      },
      '20%': {
        transform: 'translateX(100%) scaleX(0)',
        opacity: 0.5,
      },
      to: {
        transform: 'translateX(0) scaleX(1)',
        opacity: 0,
      },
    },
  };

  return {
    ...baseStyle,
    ...lineStyle,
    ...circleStyle,
    ...stepStyle,
    ...smallLineStyle,
    ...keyframes,
  };
}
