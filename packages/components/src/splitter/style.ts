import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

function genNoMotionStyle(): CSSObject {
  return {
    '@media (prefers-reduced-motion: reduce)': {
      '&, &::before, &::after': {
        transition: 'none',
        animation: 'none',
      },
    },
  };
}

function genFocusOutline(token: AliasToken & Record<string, any>, offset?: number): CSSObject {
  return {
    outline: `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
    outlineOffset: offset ?? 1,
    transition: ['outline-offset', 'outline'].map((prop) => `${prop} 0s`).join(','),
  };
}

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const splitBarSize = token.splitBarSize || 2;
  const splitTriggerSize = token.splitTriggerSize || 6;
  const resizeSpinnerSize = token.resizeSpinnerSize || 20;
  const splitBarDraggableSize = token.splitBarDraggableSize ?? resizeSpinnerSize;
  return {
    splitBarSize,
    splitTriggerSize,
    splitBarDraggableSize,
    resizeSpinnerSize,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    colorFill,
    splitBarDraggableSize,
    splitBarSize,
    splitTriggerSize,
    controlItemBgHover,
    controlItemBgActive,
    controlItemBgActiveHover,
    colorPrimary,
    rootPrefixCls,
  } = token;

  const varName = (name: string) => `--${rootPrefixCls}-splitter-${name}`;
  const varRef = (name: string) => `var(${varName(name)})`;
  const splitBarCls = `${componentCls}-bar`;
  const splitMaskCls = `${componentCls}-mask`;
  const splitPanelCls = `${componentCls}-panel`;
  const halfTriggerSize = splitTriggerSize / 2;

  const centerStyle: CSSObject = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  };

  const splitterBarPreviewStyle: CSSObject = {
    position: 'absolute',
    background: colorPrimary,
    opacity: 0.2,
    pointerEvents: 'none',
    transition: 'none',
    zIndex: 1,
    display: 'none',
  };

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
      display: 'flex',
      width: '100%',
      height: '100%',
      alignItems: 'stretch',

      // ======================== SplitBar ========================
      [`> ${splitBarCls}`]: {
        flex: 'none',
        position: 'relative',
        userSelect: 'none',

        // ======================= Dragger =======================
        [`${splitBarCls}-dragger`]: {
          ...centerStyle,
          zIndex: 1,
          '&::before': {
            content: '""',
            background: controlItemBgHover,
            ...centerStyle,
          },
          '&::after': {
            content: '""',
            background: colorFill,
            ...centerStyle,
          },
          [`&:hover:not(${splitBarCls}-dragger-active)`]: {
            '&::before': {
              background: controlItemBgActive,
            },
          },
          '&-active': {
            zIndex: 2,
            '&::before': {
              background: controlItemBgActiveHover,
            },
          },
          [`&-active${splitBarCls}-dragger-customize`]: {
            [`${splitBarCls}-dragger-icon`]: {
              color: colorPrimary,
            },
          },
          [`&-disabled${splitBarCls}-dragger`]: {
            zIndex: 0,
            '&, &:hover, &-active': {
              cursor: 'default',
              '&::before': {
                background: controlItemBgHover,
              },
            },
            '&::after': {
              display: 'none',
            },
            [`${splitBarCls}-dragger-icon`]: {
              display: 'none',
            },
          },
          '&-customize': {
            [`${splitBarCls}-dragger-icon`]: {
              ...centerStyle,
              display: 'flex',
              alignItems: 'center',
              color: colorFill,
            },
            '&::after': {
              display: 'none',
            },
          },
        },

        // ======================= Collapse =======================
        [`${splitBarCls}-collapse-bar`]: {
          ...centerStyle,
          zIndex: token.zIndexPopupBase,
          background: controlItemBgHover,
          fontSize: token.fontSizeSM,
          borderRadius: token.borderRadiusXS,
          color: token.colorText,
          cursor: 'pointer',
          opacity: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          '&:focus-visible': genFocusOutline(token),
          [`&:hover:not(${splitBarCls}-collapse-bar-customize)`]: {
            background: controlItemBgActive,
          },
          [`&:active:not(${splitBarCls}-collapse-bar-customize)`]: {
            background: controlItemBgActiveHover,
          },
          [`${splitBarCls}-collapse-icon`]: {
            display: 'flex',
            alignItems: 'center',
          },
        },
        [`${splitBarCls}-collapse-bar-customize`]: {
          background: 'transparent',
        },
        '&:hover, &:active, &:focus-within': {
          [`${splitBarCls}-collapse-bar-hover-only`]: {
            opacity: 1,
          },
        },
        [`${splitBarCls}-collapse-bar-hover-only`]: {
          '@media(hover:none)': {
            opacity: 1,
          },
        },
        [`${splitBarCls}-collapse-bar-always-hidden`]: {
          display: 'none',
        },
        [`${splitBarCls}-collapse-bar-always-visible`]: {
          opacity: 1,
        },
      },

      // =========================== Mask =========================
      [splitMaskCls]: {
        position: 'fixed',
        zIndex: token.zIndexPopupBase,
        inset: 0,
        '&-horizontal': {
          cursor: 'col-resize',
        },
        '&-vertical': {
          cursor: 'row-resize',
        },
      },

      // ==========================================================
      // ==                        Layout                        ==
      // ==========================================================
      '&-horizontal': {
        flexDirection: 'row',
        [`> ${splitBarCls}`]: {
          width: 0,
          [`${splitBarCls}-preview`]: {
            height: '100%',
            width: splitBarSize,
            ...splitterBarPreviewStyle,
            [`&${splitBarCls}-preview-active`]: {
              display: 'block',
              transform: `translate3d(${varRef('bar-preview-offset')}, 0, 0)`,
            },
          },
          [`${splitBarCls}-dragger`]: {
            cursor: 'col-resize',
            height: '100%',
            width: splitTriggerSize,
            '&::before': {
              height: '100%',
              width: splitBarSize,
            },
            '&::after': {
              height: splitBarDraggableSize,
              width: splitBarSize,
            },
          },
          [`${splitBarCls}-collapse-bar`]: {
            width: token.fontSizeSM,
            height: token.controlHeightSM,
            '&-start': {
              left: 'auto',
              right: halfTriggerSize,
              transform: 'translateY(-50%)',
            },
            '&-end': {
              left: halfTriggerSize,
              right: 'auto',
              transform: 'translateY(-50%)',
            },
          },
        },
      },
      '&-vertical': {
        flexDirection: 'column',
        [`> ${splitBarCls}`]: {
          height: 0,
          [`${splitBarCls}-preview`]: {
            height: splitBarSize,
            width: '100%',
            ...splitterBarPreviewStyle,
            [`&${splitBarCls}-preview-active`]: {
              display: 'block',
              transform: `translate3d(0, ${varRef('bar-preview-offset')}, 0)`,
            },
          },
          [`${splitBarCls}-dragger`]: {
            cursor: 'row-resize',
            width: '100%',
            height: splitTriggerSize,
            '&::before': {
              width: '100%',
              height: splitBarSize,
            },
            '&::after': {
              width: splitBarDraggableSize,
              height: splitBarSize,
            },
          },
          [`${splitBarCls}-collapse-bar`]: {
            height: token.fontSizeSM,
            width: token.controlHeightSM,
            '&-start': {
              top: 'auto',
              bottom: halfTriggerSize,
              transform: 'translateX(-50%)',
            },
            '&-end': {
              top: halfTriggerSize,
              bottom: 'auto',
              transform: 'translateX(-50%)',
            },
          },
        },
      },

      // ========================= Panels =========================
      [splitPanelCls]: {
        overflow: 'auto',
        scrollbarWidth: 'thin',
        boxSizing: 'border-box',
        '&-hidden': {
          overflow: 'hidden',
        },
        [`&:has(${componentCls}:only-child)`]: {
          overflow: 'hidden',
        },
        '&-transition': {
          transition: `flex-basis ${token.motionDurationSlow} ${token.motionEaseInOut}`,
          ...genNoMotionStyle(),
        },
      },
    },
  };
}
