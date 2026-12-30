import type { CSSObject } from '@antd-solid/cssinjs';
import { FastColor } from '@ant-design/fast-color';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const white = token.colorTextLightSolid;
  return {
    zIndexPopup: token.zIndexPopupBase + 80,
    previewOperationColor: new FastColor(white).setA(0.65).toRgbString(),
    previewOperationHoverColor: new FastColor(white).setA(0.85).toRgbString(),
    previewOperationColorDisabled: new FastColor(white).setA(0.25).toRgbString(),
    previewOperationSize: token.fontSizeIcon * 1.5,
    progressAnimationDuration: '3s',
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const { componentCls } = token;
  const previewCls = `${componentCls}-preview`;
  const operationsBg = new FastColor(token.colorBgMask).setA(0.1).toRgbString();
  const operationsBgHover = new FastColor(token.colorBgMask).setA(0.2).toRgbString();
  const singleBtn: CSSObject = {
    position: 'absolute',
    color: token.colorTextLightSolid,
    backgroundColor: operationsBg,
    borderRadius: '50%',
    padding: token.paddingSM,
    outline: 0,
    border: 0,
    cursor: 'pointer',
    transition: `all ${token.motionDurationSlow}`,
    display: 'flex',
    fontSize: token.previewOperationSize,
    '&:hover': { backgroundColor: operationsBgHover },
    '&:active': { backgroundColor: operationsBg },
  };

  return {
    [componentCls]: {
      position: 'relative',
      display: 'inline-block',
      [`${componentCls}-img`]: {
        width: '100%',
        height: 'auto',
        verticalAlign: 'middle',
      },
      [`${componentCls}-img-placeholder`]: {
        backgroundColor: token.colorBgContainerDisabled,
        backgroundImage:
          "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTQuNSAyLjVoLTEzQS41LjUgMCAwIDAgMSAzdjEwYS41LjUgMCAwIDAgLjUuNWgxM2EuNS41IDAgMCAwIC41LS41VjNhLjUuNSAwIDAgMC0uNS0uNXpNNS4yODEgNC43NWExIDEgMCAwIDEgMCAyIDEgMSAwIDAgMSAwLTJ6bTguMDMgNi44M2EuMTI3LjEyNyAwIDAgMS0uMDgxLjAzSDIuNzY5YS4xMjUuMTI1IDAgMCAxLS4wOTYtLjIwN2wyLjY2MS0zLjE1NmEuMTI2LjEyNiAwIDAgMSAuMTc3LS4wMTZsLjAxNi4wMTZMNy4wOCAxMC4wOWwyLjQ3LTIuOTNhLjEyNi4xMjYgMCAwIDEgLjE3Ny0uMDE2bC4wMTUuMDE2IDMuNTg4IDQuMjQ0YS4xMjcuMTI3IDAgMCAxLS4wMi4xNzV6IiBmaWxsPSIjOEM4QzhDIiBmaWxsLXJ1bGU9Im5vbnplcm8iLz48L3N2Zz4=')",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
        backgroundSize: '30%',
      },
      [`${componentCls}-placeholder`]: {
        position: 'absolute',
        inset: 0,
      },
      [`${componentCls}-cover`]: {
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: token.colorTextLightSolid,
        background: new FastColor('#000').setA(0.3).toRgbString(),
        cursor: 'pointer',
        opacity: 0,
        transition: `opacity ${token.motionDurationSlow}`,
      },
      '&:hover, &:focus-visible': {
        [`${componentCls}-cover`]: { opacity: 1 },
      },
      [`${componentCls}-cover-top`]: { inset: '0 0 auto 0' },
      [`${componentCls}-cover-bottom`]: { inset: 'auto 0 0 0' },
    },

    [`${componentCls}-preview`]: {
      textAlign: 'center',
      inset: 0,
      position: 'fixed',
      userSelect: 'none',
      zIndex: token.zIndexPopup,
      [`${previewCls}-mask`]: {
        inset: 0,
        position: 'absolute',
        background: token.colorBgMask,
        backdropFilter: 'blur(0px)',
        transition: `backdrop-filter ${token.motionDurationSlow}`,
        [`&${componentCls}-preview-mask-blur`]: { backdropFilter: 'blur(4px)' },
        [`&${componentCls}-preview-mask-hidden`]: { display: 'none' },
      },
      [`${previewCls}-body`]: {
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '> *': { pointerEvents: 'auto' },
      },
      [`${previewCls}-img`]: {
        maxWidth: '100%',
        maxHeight: '70%',
        verticalAlign: 'middle',
        transform: 'scale3d(1, 1, 1)',
        transition: `transform ${token.motionDurationSlow} ${token.motionEaseOut} 0s`,
      },
      [`${previewCls}-close`]: {
        ...singleBtn,
        top: token.marginSM,
        insetInlineEnd: token.marginSM,
      },
      [`${previewCls}-switch`]: {
        ...singleBtn,
        top: '50%',
        transform: 'translateY(-50%)',
        '&-disabled': {
          '&, &:hover, &:active': {
            color: token.previewOperationColorDisabled,
            background: 'transparent',
            cursor: 'not-allowed',
          },
        },
        '&-prev': { insetInlineStart: token.marginSM },
        '&-next': { insetInlineEnd: token.marginSM },
      },
      [`${previewCls}-footer`]: {
        position: 'absolute',
        bottom: token.marginXL,
        left: '50%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: token.previewOperationColor,
        transform: 'translateX(-50%)',
        gap: token.margin,
      },
      [`${previewCls}-actions`]: {
        display: 'flex',
        gap: token.paddingSM,
        padding: `0 ${token.paddingLG}px`,
        backgroundColor: operationsBg,
        borderRadius: 100,
        fontSize: token.previewOperationSize,
        '&-action': {
          color: 'inherit',
          background: 'transparent',
          border: 0,
          font: 'inherit',
          padding: token.paddingSM,
          cursor: 'pointer',
          transition: `all ${token.motionDurationSlow}`,
          display: 'flex',
          [`&:not(${previewCls}-actions-action-disabled):hover`]: {
            color: token.previewOperationHoverColor,
          },
          '&-disabled': {
            color: token.previewOperationColorDisabled,
            cursor: 'not-allowed',
          },
        },
      },
      [`${previewCls}-progress`]: {
        color: token.previewOperationColor,
        fontSize: token.fontSizeSM,
      },
    },
  };
}
