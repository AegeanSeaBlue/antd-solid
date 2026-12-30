import type { SeedToken } from './seed';

export interface AliasToken extends SeedToken {
  colorPrimaryBg: string;
  colorPrimaryBgHover: string;
  colorPrimaryBorder: string;
  colorPrimaryBorderHover: string;
  colorPrimaryHover: string;
  colorPrimaryActive: string;
  colorPrimaryTextHover: string;
  colorPrimaryText: string;
  colorPrimaryTextActive: string;
  colorSuccessBg: string;
  colorSuccessBgHover: string;
  colorSuccessBorder: string;
  colorSuccessBorderHover: string;
  colorSuccessHover: string;
  colorSuccessActive: string;
  colorSuccessTextHover: string;
  colorSuccessText: string;
  colorSuccessTextActive: string;
  colorErrorBg: string;
  colorErrorBgHover: string;
  colorErrorBgFilledHover: string;
  colorErrorBgActive: string;
  colorErrorBorder: string;
  colorErrorBorderHover: string;
  colorErrorHover: string;
  colorErrorActive: string;
  colorErrorTextHover: string;
  colorErrorText: string;
  colorErrorTextActive: string;
  colorWarningBg: string;
  colorWarningBgHover: string;
  colorWarningBorder: string;
  colorWarningBorderHover: string;
  colorWarningHover: string;
  colorWarningActive: string;
  colorWarningTextHover: string;
  colorWarningText: string;
  colorWarningTextActive: string;
  colorInfoBg: string;
  colorInfoBgHover: string;
  colorInfoBorder: string;
  colorInfoBorderHover: string;
  colorInfoHover: string;
  colorInfoActive: string;
  colorInfoTextHover: string;
  colorInfoText: string;
  colorInfoTextActive: string;
  colorLinkHover: string;
  colorLinkActive: string;
  colorBgMask: string;
  colorWhite: string;

  colorBgBase: string;
  colorTextBase: string;
  colorShadow: string;
  colorText: string;
  colorTextSecondary: string;
  colorTextTertiary: string;
  colorTextQuaternary: string;
  colorFill: string;
  colorFillSecondary: string;
  colorFillTertiary: string;
  colorFillQuaternary: string;
  colorBgSolid: string;
  colorBgSolidHover: string;
  colorBgSolidActive: string;
  colorBgLayout: string;
  colorBgContainer: string;
  colorBgElevated: string;
  colorBgSpotlight: string;
  colorBgBlur: string;
  colorBorder: string;
  colorBorderDisabled: string;
  colorBorderSecondary: string;

  fontSizeSM: number;
  fontSizeLG: number;
  fontSizeXL: number;
  fontSizeHeading1: number;
  fontSizeHeading2: number;
  fontSizeHeading3: number;
  fontSizeHeading4: number;
  fontSizeHeading5: number;
  lineHeight: number;
  lineHeightLG: number;
  lineHeightSM: number;
  lineHeightHeading1: number;
  lineHeightHeading2: number;
  lineHeightHeading3: number;
  lineHeightHeading4: number;
  lineHeightHeading5: number;

  sizeXXS: number;
  sizeXS: number;
  sizeSM: number;
  size: number;
  sizeMS: number;
  sizeMD: number;
  sizeLG: number;
  sizeXL: number;
  sizeXXL: number;

  controlHeightSM: number;
  controlHeightXS: number;
  controlHeightLG: number;

  motionDurationFast: string;
  motionDurationMid: string;
  motionDurationSlow: string;
  lineWidthBold: number;

  borderRadiusXS: number;
  borderRadiusSM: number;
  borderRadiusLG: number;
  borderRadiusOuter: number;

  colorFillContent: string;
  colorFillContentHover: string;
  colorFillAlter: string;
  colorBgContainerDisabled: string;
  colorBorderBg: string;
  colorSplit: string;
  colorTextPlaceholder: string;
  colorTextDisabled: string;
  colorTextHeading: string;
  colorTextLabel: string;
  colorTextDescription: string;
  colorTextLightSolid: string;
  colorHighlight: string;
  colorBgTextHover: string;
  colorBgTextActive: string;
  colorIcon: string;
  colorIconHover: string;
  colorErrorOutline: string;
  colorWarningOutline: string;
  colorErrorAffix: string;
  colorWarningAffix: string;
  fontHeight: number;
  fontHeightSM: number;
  fontHeightLG: number;
  fontSizeIcon: number;
  lineWidthFocus: number;
  controlOutlineWidth: number;
  controlInteractiveSize: number;
  controlItemBgHover: string;
  controlItemBgActive: string;
  controlItemBgActiveHover: string;
  controlItemBgActiveDisabled: string;
  controlTmpOutline: string;
  controlOutline: string;
  fontWeightStrong: number;
  opacityLoading: number;
  linkDecoration: string;
  linkHoverDecoration: string;
  linkFocusDecoration: string;
  controlPaddingHorizontal: number;
  controlPaddingHorizontalSM: number;
  paddingXXS: number;
  paddingXS: number;
  paddingSM: number;
  padding: number;
  paddingMD: number;
  paddingLG: number;
  paddingXL: number;
  paddingContentHorizontalLG: number;
  paddingContentVerticalLG: number;
  paddingContentHorizontal: number;
  paddingContentVertical: number;
  paddingContentHorizontalSM: number;
  paddingContentVerticalSM: number;
  marginXXS: number;
  marginXS: number;
  marginSM: number;
  margin: number;
  marginMD: number;
  marginLG: number;
  marginXL: number;
  marginXXL: number;
  boxShadow: string;
  boxShadowSecondary: string;
  boxShadowTertiary: string;
  screenXS: number;
  screenSM: number;
  screenMD: number;
  screenLG: number;
  screenXL: number;
  screenXXL: number;
  screenXXXL: number;
  boxShadowPopoverArrow: string;
  dropShadowPopover: string;
  boxShadowCard: string;
  [key: string]: any;
}

export interface MapToken extends AliasToken {
  [key: string]: any;
}

export type SeedOverride = Partial<SeedToken> & Record<string, any>;

export type Algorithm = (seedToken: SeedToken, mapToken?: MapToken) => MapToken;

export interface ThemeConfig {
  /** Seed / alias token overrides. */
  token?: SeedOverride;
  /** Algorithm(s) applied to derive final tokens. */
  algorithm?: Algorithm | Algorithm[];
  /** Component-level token overrides, keyed by antd component name (e.g. Button). */
  components?: Record<string, Record<string, any>>;
  /** Whether to inherit parent ConfigProvider theme (default true). */
  inherit?: boolean;
}

export interface Locale {
  locale: string;
  [key: string]: any;
}

export type WaveTriggerType = 'click' | 'mousedown' | 'mouseup' | 'pointerdown' | 'pointerup';

export interface WaveEffectInfo {
  /** Full class string for the wave element, including the CSS-in-JS scope hash. */
  className: string;
  /** CSS-in-JS scope hash registered for the Wave style. */
  hashId: string;
  /** Current component token (includes prepared Button/component tokens). */
  token: AliasToken;
  /** Component name that triggered the wave, e.g. `Button`. */
  component?: string;
  /** Native event that triggered the wave. */
  event?: Event;
  /** Root prefix (e.g. `ant`) used to name the `--ant-wave-color` variable. */
  rootPrefixCls: string;
  /** Optional computed-style prop used to pick the wave color. */
  colorSource?: string;
  /** Explicit wave color override. */
  color?: string | null;
  /** Use the fast/small-control transition. */
  quick?: boolean;
}

export interface WaveConfig {
  /** Disable wave effects globally. */
  disabled?: boolean;
  /** Custom wave renderer; defaults to the built-in `showWaveEffect`. */
  showEffect?: (target: HTMLElement, info: WaveEffectInfo) => void;
  /** Native event used to trigger the wave, defaults to `click`. */
  triggerType?: WaveTriggerType;
}
