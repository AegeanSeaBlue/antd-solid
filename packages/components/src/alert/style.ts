import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const paddingHorizontal = 12;
  return {
    containerBorderRadius: token.borderRadiusLG,
    withDescriptionIconSize: token.fontSizeHeading3,
    defaultPadding: `${token.paddingContentVerticalSM}px ${paddingHorizontal}px`,
    withDescriptionPadding: `${token.paddingMD}px ${token.paddingContentHorizontalLG}px`,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    iconCls,
    colorText,
    colorTextHeading,
    colorTextDisabled,
    colorIcon,
    colorIconHover,
    motionDurationSlow: duration,
    motionDurationMid,
    motionEaseInOutCirc,
    marginXS,
    marginSM,
    marginBottom = 0,
    fontSize,
    fontSizeLG,
    fontSizeIcon,
    lineHeight,
    lineWidth,
    lineType,
    withDescriptionPadding,
    defaultPadding,
    containerBorderRadius,
    withDescriptionIconSize,
    colorSuccess,
    colorSuccessBg,
    colorSuccessBorder,
    colorWarning,
    colorWarningBg,
    colorWarningBorder,
    colorError,
    colorErrorBg,
    colorErrorBorder,
    colorInfo,
    colorInfoBg,
    colorInfoBorder,
  } = token;

  const typeStyle = (bgColor: string, iconColor: string): CSSObject => ({
    background: bgColor,
    [`${componentCls}-icon`]: {
      color: iconColor,
    },
  });

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: marginBottom,
      color: colorText,
      fontSize,
      lineHeight,
      fontFamily: token.fontFamily,
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      padding: defaultPadding,
      wordWrap: 'break-word',
      borderRadius: containerBorderRadius,
      borderWidth: lineWidth,
      borderStyle: lineType,

      [`&${componentCls}-success`]: {
        borderColor: colorSuccessBorder,
        ...typeStyle(colorSuccessBg, colorSuccess),
      },
      [`&${componentCls}-info`]: {
        borderColor: colorInfoBorder,
        ...typeStyle(colorInfoBg, colorInfo),
      },
      [`&${componentCls}-warning`]: {
        borderColor: colorWarningBorder,
        ...typeStyle(colorWarningBg, colorWarning),
      },
      [`&${componentCls}-error`]: {
        borderColor: colorErrorBorder,
        ...typeStyle(colorErrorBg, colorError),
        [`${componentCls}-description > pre`]: {
          margin: 0,
          padding: 0,
        },
      },
      [`&${componentCls}-filled`]: {
        borderColor: 'transparent',
      },
      [`&${componentCls}-rtl`]: {
        direction: 'rtl',
      },
      [`${componentCls}-section`]: {
        flex: 1,
        minWidth: 0,
      },
      [`${componentCls}-icon`]: {
        marginInlineEnd: marginXS,
        lineHeight: 0,
      },
      [`${componentCls}-description`]: {
        display: 'none',
        fontSize,
        lineHeight,
      },
      [`${componentCls}-title`]: {
        color: colorTextHeading,
      },
      [`&${componentCls}-motion-leave`]: {
        overflow: 'hidden',
        opacity: 1,
        transition: ['max-height', 'opacity', 'padding-top', 'padding-bottom', 'margin-bottom']
          .map((prop) => `${prop} ${duration} ${motionEaseInOutCirc}`)
          .join(', '),
      },
      [`&${componentCls}-motion-leave-active`]: {
        maxHeight: 0,
        marginBottom: '0 !important',
        paddingTop: 0,
        paddingBottom: 0,
        opacity: 0,
      },
      [`&${componentCls}-with-description`]: {
        alignItems: 'flex-start',
        padding: withDescriptionPadding,
        [`${componentCls}-icon`]: {
          marginInlineEnd: marginSM,
          fontSize: withDescriptionIconSize,
          lineHeight: 0,
        },
        [`${componentCls}-title`]: {
          display: 'block',
          marginBottom: marginXS,
          color: colorTextHeading,
          fontSize: fontSizeLG,
        },
        [`${componentCls}-description`]: {
          display: 'block',
          color: colorText,
        },
      },
      [`&${componentCls}-banner`]: {
        marginBottom: 0,
        border: '0 !important',
        borderRadius: 0,
      },
      [`${componentCls}-actions`]: {
        marginInlineStart: marginXS,
      },
      [`${componentCls}-close-icon`]: {
        marginInlineStart: marginXS,
        padding: 0,
        overflow: 'hidden',
        fontSize: fontSizeIcon,
        lineHeight: `${fontSizeIcon}px`,
        backgroundColor: 'transparent',
        border: 'none',
        cursor: 'pointer',
        color: colorText,
        '&:focus-visible': {
          outline: `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
          outlineOffset: 1,
        },
        [`${iconCls}-close`]: {
          color: colorIcon,
          transition: `color ${motionDurationMid}`,
          '&:hover': {
            color: colorIconHover,
          },
        },
        '&:disabled': {
          cursor: 'not-allowed',
          color: colorTextDisabled,
          [`${iconCls}-close`]: {
            color: 'inherit',
            pointerEvents: 'none',
          },
        },
      },
    },
  };
}
