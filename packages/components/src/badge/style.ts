import type { CSSObject } from '@antd-solid/cssinjs';
import { PresetColors } from '../theme/seed';
import type { AliasToken } from '../theme/interface';
import { toCssLength } from '../_util/style';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const { fontSize, lineHeight, fontSizeSM, lineWidth, paddingXS } = token;
  return {
    indicatorZIndex: 'auto',
    indicatorHeight: Math.round(fontSize * lineHeight) - 2 * lineWidth,
    indicatorHeightSM: fontSize,
    dotSize: fontSizeSM / 2,
    textFontSize: fontSizeSM,
    textFontSizeSM: fontSizeSM,
    textFontWeight: 'normal',
    statusSize: fontSizeSM / 2,
    paddingInline: paddingXS,
    badgeFontHeight: token.fontHeight,
    badgeShadowSize: lineWidth,
    badgeTextColor: token.colorTextLightSolid,
    badgeColor: token.colorError,
    badgeColorHover: token.colorErrorHover,
    badgeShadowColor: token.colorBorderBg,
    badgeProcessingDuration: '1.2s',
    badgeRibbonOffset: token.marginXS,
    badgeRibbonCornerTransform: 'scaleY(0.75)',
    badgeRibbonCornerFilter: 'brightness(75%)',
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls, iconCls, antCls, lineWidth, marginXS } = token;
  const numberPrefixCls = `${antCls}-scroll-number`;
  const {
    indicatorHeight,
    indicatorHeightSM,
    dotSize,
    statusSize,
    badgeShadowSize,
    badgeTextColor,
    badgeColor,
    badgeColorHover,
    badgeShadowColor,
  } = token;
  const ribbonPrefixCls = `${antCls}-ribbon`;
  const ribbonWrapperPrefixCls = `${antCls}-ribbon-wrapper`;
  const badgeFontHeight = token.badgeFontHeight ?? token.fontHeight;
  const badgeRibbonOffset = token.badgeRibbonOffset ?? marginXS;

  const colorPreset: CSSObject = {};
  for (const colorKey of PresetColors) {
    const darkColor = token[`${colorKey}6`];
    colorPreset[`&${componentCls} ${componentCls}-color-${colorKey}`] = {
      background: darkColor,
      [`&:not(${componentCls}-count)`]: { color: darkColor },
      'a:hover &': { background: darkColor },
    };
    colorPreset[`&${ribbonPrefixCls}-color-${colorKey}`] = {
      background: darkColor,
      color: darkColor,
    };
  }

  return {
    [componentCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorText,
      fontSize: token.fontSize,
      listStyle: 'none',
      fontFamily: token.fontFamily,
      position: 'relative',
      display: 'inline-block',
      width: 'fit-content',
      lineHeight: 1,

      [`${componentCls}-count`]: {
        display: 'inline-flex',
        justifyContent: 'center',
        zIndex: token.indicatorZIndex,
        minWidth: indicatorHeight,
        height: indicatorHeight,
        color: badgeTextColor,
        fontWeight: token.textFontWeight,
        fontSize: token.textFontSize,
        lineHeight: toCssLength(indicatorHeight),
        whiteSpace: 'nowrap',
        textAlign: 'center',
        background: badgeColor,
        borderRadius: indicatorHeight / 2,
        boxShadow: `0 0 0 ${toCssLength(badgeShadowSize)} ${badgeShadowColor}`,
        transition: `background-color ${token.motionDurationMid}`,
        a: { color: badgeTextColor },
        'a:hover': { color: badgeTextColor },
        'a:hover &': { background: badgeColorHover },
      },
      [`${componentCls}-count-sm`]: {
        minWidth: indicatorHeightSM,
        height: indicatorHeightSM,
        fontSize: token.textFontSizeSM,
        lineHeight: toCssLength(indicatorHeightSM),
        borderRadius: indicatorHeightSM / 2,
      },
      [`${componentCls}-multiple-words`]: {
        paddingInline: token.paddingInline,
        bdi: { unicodeBidi: 'plaintext' },
      },
      [`${componentCls}-dot`]: {
        zIndex: token.indicatorZIndex,
        width: dotSize,
        minWidth: dotSize,
        height: dotSize,
        background: badgeColor,
        borderRadius: '100%',
        boxShadow: `0 0 0 ${toCssLength(badgeShadowSize)} ${badgeShadowColor}`,
      },
      [`${componentCls}-count, ${componentCls}-dot, ${numberPrefixCls}-custom-component`]: {
        position: 'absolute',
        top: 0,
        insetInlineEnd: 0,
        transform: 'translate(50%, -50%)',
        transformOrigin: '100% 0%',
        [`&${iconCls}-spin`]: {
          animationName: 'antBadgeLoadingCircle',
          animationDuration: '1s',
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
        },
      },
      [`&${componentCls}-status`]: {
        lineHeight: 'inherit',
        verticalAlign: 'baseline',
        [`${componentCls}-status-dot`]: {
          position: 'relative',
          top: -1,
          display: 'inline-block',
          width: statusSize,
          height: statusSize,
          verticalAlign: 'middle',
          borderRadius: '50%',
        },
        [`${componentCls}-status-success`]: { backgroundColor: token.colorSuccess },
        [`${componentCls}-status-processing`]: {
          overflow: 'visible',
          color: token.colorInfoTextHover,
          backgroundColor: token.colorInfo,
          borderColor: 'currentcolor',
          '&::after': {
            position: 'absolute',
            top: 0,
            insetInlineStart: 0,
            width: '100%',
            height: '100%',
            borderWidth: badgeShadowSize,
            borderStyle: 'solid',
            borderColor: 'inherit',
            borderRadius: '50%',
            animationName: 'antStatusProcessing',
            animationDuration: token.badgeProcessingDuration,
            animationIterationCount: 'infinite',
            animationTimingFunction: 'ease-in-out',
            content: '""',
          },
        },
        [`${componentCls}-status-default`]: { backgroundColor: token.colorTextPlaceholder },
        [`${componentCls}-status-error`]: { backgroundColor: token.colorError },
        [`${componentCls}-status-warning`]: { backgroundColor: token.colorWarning },
        [`${componentCls}-status-text`]: {
          marginInlineStart: marginXS,
          color: token.colorText,
          fontSize: token.fontSize,
        },
      },
      ...colorPreset,
      [`${componentCls}-zoom-appear, ${componentCls}-zoom-enter`]: {
        animationName: 'antZoomBadgeIn',
        animationDuration: token.motionDurationSlow,
        animationTimingFunction: token.motionEaseOutBack,
        animationFillMode: 'both',
      },
      [`${componentCls}-zoom-leave`]: {
        animationName: 'antZoomBadgeOut',
        animationDuration: token.motionDurationSlow,
        animationTimingFunction: token.motionEaseOutBack,
        animationFillMode: 'both',
      },
      [`&${componentCls}-not-a-wrapper`]: {
        [`${componentCls}-zoom-appear, ${componentCls}-zoom-enter`]: {
          animationName: 'antNoWrapperZoomBadgeIn',
          animationDuration: token.motionDurationSlow,
          animationTimingFunction: token.motionEaseOutBack,
        },
        [`${componentCls}-zoom-leave`]: {
          animationName: 'antNoWrapperZoomBadgeOut',
          animationDuration: token.motionDurationSlow,
          animationTimingFunction: token.motionEaseOutBack,
        },
        [`&:not(${componentCls}-status)`]: { verticalAlign: 'middle' },
        [`${numberPrefixCls}-custom-component, ${componentCls}-count`]: { transform: 'none' },
        [`${numberPrefixCls}-custom-component, ${numberPrefixCls}`]: {
          position: 'relative',
          top: 'auto',
          display: 'block',
          transformOrigin: '50% 50%',
        },
      },
      [numberPrefixCls]: {
        overflow: 'hidden',
        transition: `all ${token.motionDurationMid} ${token.motionEaseOutBack}`,
        [`${numberPrefixCls}-only`]: {
          position: 'relative',
          display: 'inline-block',
          height: indicatorHeight,
          transition: `all ${token.motionDurationSlow} ${token.motionEaseOutBack}`,
          WebkitTransformStyle: 'preserve-3d',
          WebkitBackfaceVisibility: 'hidden',
        },
      },
      [`&${componentCls}-rtl`]: {
        direction: 'rtl',
        [`${componentCls}-count, ${componentCls}-dot, ${numberPrefixCls}-custom-component`]: {
          transform: 'translate(-50%, -50%)',
        },
      },
    },

    // ============================== Keyframes ==============================
    '@keyframes antStatusProcessing': {
      '0%': { transform: 'scale(0.8)', opacity: 0.5 },
      '100%': { transform: 'scale(2.4)', opacity: 0 },
    },
    '@keyframes antZoomBadgeIn': {
      '0%': { transform: 'scale(0) translate(50%, -50%)', opacity: 0 },
      '100%': { transform: 'scale(1) translate(50%, -50%)' },
    },
    '@keyframes antZoomBadgeOut': {
      '0%': { transform: 'scale(1) translate(50%, -50%)' },
      '100%': { transform: 'scale(0) translate(50%, -50%)', opacity: 0 },
    },
    '@keyframes antNoWrapperZoomBadgeIn': {
      '0%': { transform: 'scale(0)', opacity: 0 },
      '100%': { transform: 'scale(1)' },
    },
    '@keyframes antNoWrapperZoomBadgeOut': {
      '0%': { transform: 'scale(1)' },
      '100%': { transform: 'scale(0)', opacity: 0 },
    },
    '@keyframes antBadgeLoadingCircle': {
      '0%': { transformOrigin: '50%' },
      '100%': { transform: 'translate(50%, -50%) rotate(360deg)', transformOrigin: '50%' },
    },

    // ============================== Ribbon ==============================
    [ribbonWrapperPrefixCls]: { position: 'relative' },
    [ribbonPrefixCls]: {
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      color: token.colorPrimary,
      fontSize: token.fontSize,
      fontFamily: token.fontFamily,
      lineHeight: toCssLength(badgeFontHeight),
      listStyle: 'none',
      position: 'absolute',
      top: marginXS,
      paddingInline: token.paddingXS,
      whiteSpace: 'nowrap',
      backgroundColor: token.colorPrimary,
      borderRadius: token.borderRadiusSM,
      [`${ribbonPrefixCls}-content`]: { color: badgeTextColor },
      [`${ribbonPrefixCls}-corner`]: {
        position: 'absolute',
        top: '100%',
        width: badgeRibbonOffset,
        height: badgeRibbonOffset,
        color: 'currentcolor',
        border: `${badgeRibbonOffset / 2}px solid`,
        transform: token.badgeRibbonCornerTransform,
        transformOrigin: 'top',
        filter: token.badgeRibbonCornerFilter,
      },
      ...colorPreset,
      [`&${ribbonPrefixCls}-placement-end`]: {
        insetInlineEnd: -badgeRibbonOffset,
        borderEndEndRadius: 0,
        [`${ribbonPrefixCls}-corner`]: {
          insetInlineEnd: 0,
          borderInlineEndColor: 'transparent',
          borderBlockEndColor: 'transparent',
        },
      },
      [`&${ribbonPrefixCls}-placement-start`]: {
        insetInlineStart: -badgeRibbonOffset,
        borderEndStartRadius: 0,
        [`${ribbonPrefixCls}-corner`]: {
          insetInlineStart: 0,
          borderBlockEndColor: 'transparent',
          borderInlineStartColor: 'transparent',
        },
      },
      [`&${ribbonPrefixCls}-rtl`]: { direction: 'rtl' },
    },
  };
}
