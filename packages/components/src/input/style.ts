import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    controlHeight,
    controlHeightSM,
    controlHeightLG,
    borderRadius,
    borderRadiusSM,
    borderRadiusLG,
    fontSize,
    fontSizeLG,
    lineHeight,
    paddingInline,
    paddingInlineSM,
    paddingInlineLG,
    colorBgContainer,
    colorBorder,
    colorText,
    colorTextPlaceholder,
    colorTextDisabled,
    colorPrimaryHover,
    colorPrimaryActive,
    colorError,
    colorErrorHover,
    colorErrorBg,
    colorWarning,
    colorWarningHover,
    colorWarningBg,
    colorFillTertiary,
    colorFillSecondary,
    colorBgContainerDisabled,
    colorBorderDisabled,
    motionDurationMid,
    motionEaseInOut,
    lineWidth,
    lineWidthFocus,
    controlOutline,
    controlOutlineWidth,
    opacityLoading,
  } = token;

  const inputCls = componentCls;
  const wrapperCls = `${componentCls}-affix-wrapper`;
  const groupWrapperCls = `${componentCls}-group-wrapper`;
  const groupCls = `${componentCls}-group`;

  const baseHeight = (height: number, padInline: number): CSSObject => ({
    height,
    paddingInline: padInline,
  });

  return {
    [inputCls]: {
      boxSizing: 'border-box',
      margin: 0,
      color: colorText,
      fontSize,
      lineHeight,
      listStyle: 'none',
      position: 'relative',
      display: 'inline-block',
      width: '100%',
      minWidth: 0,
      paddingBlock: Math.max((controlHeight - fontSize * lineHeight) / 2 - lineWidth, 0),
      paddingInline,
      background: colorBgContainer,
      borderWidth: lineWidth,
      borderStyle: 'solid',
      borderColor: colorBorder,
      borderRadius,
      transition: `all ${motionDurationMid} ${motionEaseInOut}`,
      outline: 'none',
      appearance: 'none',

      '&::placeholder': {
        color: colorTextPlaceholder,
        userSelect: 'none',
      },
      '&:hover': {
        borderColor: colorPrimaryHover,
      },
      '&:focus, &-focused': {
        borderColor: colorPrimaryHover,
        boxShadow: `0 0 0 ${controlOutlineWidth}px ${controlOutline}`,
      },
      '&[disabled], &-disabled': {
        color: colorTextDisabled,
        backgroundColor: colorBgContainerDisabled,
        borderColor: colorBorderDisabled,
        cursor: 'not-allowed',
        boxShadow: 'none',
        opacity: 1,
      },

      // Variants
      [`&${inputCls}-borderless`]: {
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        boxShadow: 'none',
      },
      [`&${inputCls}-filled`]: {
        borderColor: 'transparent',
        backgroundColor: colorFillTertiary,
        '&:hover, &:focus': {
          backgroundColor: colorFillSecondary,
          borderColor: 'transparent',
          boxShadow: 'none',
        },
      },
      [`&${inputCls}-underlined`]: {
        borderRadius: 0,
        borderTopWidth: 0,
        borderInlineWidth: 0,
        borderBottomColor: colorBorder,
        backgroundColor: 'transparent',
        '&:hover, &:focus': {
          backgroundColor: 'transparent',
          boxShadow: 'none',
          borderBottomColor: colorPrimaryHover,
        },
      },

      // Status
      [`&${inputCls}-status-error`]: {
        borderColor: colorError,
        '&:hover, &:focus': {
          borderColor: colorErrorHover,
          boxShadow: `0 0 0 ${controlOutlineWidth}px ${colorErrorBg}`,
        },
      },
      [`&${inputCls}-status-warning`]: {
        borderColor: colorWarning,
        '&:hover, &:focus': {
          borderColor: colorWarningHover,
          boxShadow: `0 0 0 ${controlOutlineWidth}px ${colorWarningBg}`,
        },
      },

      // Sizes
      [`&${inputCls}-sm`]: {
        ...baseHeight(controlHeightSM, paddingInlineSM),
        fontSize,
        borderRadius: borderRadiusSM,
      },
      [`&${inputCls}-lg`]: {
        ...baseHeight(controlHeightLG, paddingInlineLG),
        fontSize: fontSizeLG,
        borderRadius: borderRadiusLG,
      },
    },

    [wrapperCls]: {
      boxSizing: 'border-box',
      position: 'relative',
      display: 'inline-flex',
      width: '100%',
      minWidth: 0,
      alignItems: 'center',
      paddingInline,
      color: colorText,
      fontSize,
      lineHeight,
      background: colorBgContainer,
      borderWidth: lineWidth,
      borderStyle: 'solid',
      borderColor: colorBorder,
      borderRadius,
      transition: `all ${motionDurationMid} ${motionEaseInOut}`,

      '&:hover': {
        borderColor: colorPrimaryHover,
      },
      '&:focus-within, &-focused': {
        borderColor: colorPrimaryHover,
        boxShadow: `0 0 0 ${controlOutlineWidth}px ${controlOutline}`,
      },

      [`${inputCls}`]: {
        padding: 0,
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        background: 'transparent',
        height: 'auto',
        flex: 1,
        '&:hover, &:focus': {
          boxShadow: 'none',
        },
      },

      [`${componentCls}-prefix`]: {
        display: 'inline-flex',
        alignItems: 'center',
        color: token.colorTextTertiary,
        marginInlineEnd: token.marginXXS,
        flex: 'none',
      },
      [`${componentCls}-suffix`]: {
        display: 'inline-flex',
        alignItems: 'center',
        color: token.colorTextTertiary,
        marginInlineStart: token.marginXXS,
        flex: 'none',
      },
      [`${componentCls}-clear-icon`]: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: token.colorTextQuaternary,
        cursor: 'pointer',
        fontSize: token.fontSizeIcon,
        transition: `color ${motionDurationMid}`,
        '&:hover': {
          color: token.colorTextTertiary,
        },
        [`&${componentCls}-clear-hidden`]: {
          visibility: 'hidden',
        },
      },

      [`&${inputCls}-borderless`]: {
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        boxShadow: 'none',
      },
      [`&${inputCls}-filled`]: {
        borderColor: 'transparent',
        backgroundColor: colorFillTertiary,
        '&:hover, &:focus-within': {
          backgroundColor: colorFillSecondary,
          borderColor: 'transparent',
          boxShadow: 'none',
        },
      },
      [`&${inputCls}-underlined`]: {
        borderRadius: 0,
        borderTopWidth: 0,
        borderInlineWidth: 0,
        backgroundColor: 'transparent',
        '&:hover, &:focus-within': {
          backgroundColor: 'transparent',
          boxShadow: 'none',
          borderBottomColor: colorPrimaryHover,
        },
      },
      [`&${inputCls}-status-error`]: {
        borderColor: colorError,
        '&:hover, &:focus-within': {
          borderColor: colorErrorHover,
          boxShadow: `0 0 0 ${controlOutlineWidth}px ${colorErrorBg}`,
        },
      },
      [`&${inputCls}-status-warning`]: {
        borderColor: colorWarning,
        '&:hover, &:focus-within': {
          borderColor: colorWarningHover,
          boxShadow: `0 0 0 ${controlOutlineWidth}px ${colorWarningBg}`,
        },
      },
      [`&${inputCls}-disabled, &${inputCls}-affix-wrapper-disabled`]: {
        color: colorTextDisabled,
        backgroundColor: colorBgContainerDisabled,
        borderColor: colorBorderDisabled,
        cursor: 'not-allowed',
        boxShadow: 'none',
        opacity: 1,
        [`${inputCls}`]: {
          color: colorTextDisabled,
          backgroundColor: 'transparent',
          cursor: 'not-allowed',
        },
      },
      [`&${inputCls}-sm`]: {
        ...baseHeight(controlHeightSM, paddingInlineSM),
        borderRadius: borderRadiusSM,
      },
      [`&${inputCls}-lg`]: {
        ...baseHeight(controlHeightLG, paddingInlineLG),
        fontSize: fontSizeLG,
        borderRadius: borderRadiusLG,
      },
    },

    [`${componentCls}-textarea-affix-wrapper`]: {
      alignItems: 'flex-start',
      paddingBlock: Math.max((token.controlHeight - fontSize * lineHeight) / 2 - lineWidth, 0),
      [`${inputCls}`]: {
        minHeight: controlHeight - 2 * lineWidth,
        resize: 'vertical',
        padding: 0,
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        background: 'transparent',
        fontFamily: 'inherit',
        '&:hover, &:focus': { boxShadow: 'none' },
      },
    },

    [`${componentCls}-show-count`]: {
      fontSize: token.fontSizeSM,
      color: token.colorTextDescription,
    },

    [groupWrapperCls]: {
      boxSizing: 'border-box',
      display: 'inline-flex',
      width: '100%',
      [`${groupCls}`]: {
        display: 'flex',
        width: '100%',
        alignItems: 'stretch',
        [`> ${componentCls}-addon`]: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingInline,
          color: token.colorText,
          fontSize,
          backgroundColor: colorFillTertiary,
          borderWidth: lineWidth,
          borderStyle: 'solid',
          borderColor: colorBorder,
          borderRadius,
          whiteSpace: 'nowrap',
          transition: `all ${motionDurationMid}`,
        },
        [`> ${componentCls}-addon:first-child`]: {
          borderInlineEndWidth: 0,
          borderStartEndRadius: 0,
          borderEndEndRadius: 0,
        },
        [`> ${componentCls}-addon:last-child`]: {
          borderInlineStartWidth: 0,
          borderStartStartRadius: 0,
          borderEndStartRadius: 0,
        },
        [`> ${inputCls}:not(:first-child), > ${wrapperCls}:not(:first-child)`]: {
          borderStartStartRadius: 0,
          borderEndStartRadius: 0,
        },
        [`> ${inputCls}:not(:last-child), > ${wrapperCls}:not(:last-child)`]: {
          borderStartEndRadius: 0,
          borderEndEndRadius: 0,
        },
        [`> ${inputCls}:not(:first-child):not(:last-child), > ${wrapperCls}:not(:first-child):not(:last-child)`]: {
          borderRadius: 0,
        },
        [`> ${inputCls} + ${inputCls}`]: {
          marginInlineStart: -lineWidth,
        },
      },
    },

    [`${componentCls}-disabled`]: {
      opacity: opacityLoading,
      cursor: 'not-allowed',
    },

    [`${componentCls}-focused`]: {
      outline: `${Math.max(lineWidthFocus - lineWidth, 0)}px solid transparent`,
    },
  };
}
