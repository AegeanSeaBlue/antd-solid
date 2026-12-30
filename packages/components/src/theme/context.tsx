import { createContext, createMemo, useContext, type Accessor } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { deriveToken, defaultAlgorithm, darkAlgorithm, compactAlgorithm } from './algorithm';
import { defaultPresetColors, seedToken } from './seed';
import type { AliasToken, Locale, ThemeConfig, WaveConfig } from './interface';
import enUS from '../locale/en_US';

export type SizeType = 'small' | 'middle' | 'large' | undefined;
export type DirectionType = 'ltr' | 'rtl';

export interface ConfigContextValue {
  readonly prefixCls: string;
  readonly direction: DirectionType;
  readonly componentSize: SizeType;
  readonly locale: Locale;
  readonly token: AliasToken;
  readonly themeConfig: ThemeConfig;
  readonly themeToken: Record<string, any>;
  readonly themeAlgorithm: ThemeConfig['algorithm'];
  readonly componentOverrides: Record<string, Record<string, any>>;
  readonly wave?: WaveConfig;
  readonly getPrefixCls: (suffix?: string, customizePrefixCls?: string) => string;
  readonly getPopupContainer: (triggerNode?: HTMLElement) => HTMLElement;
}

export interface ConfigProviderProps {
  prefixCls?: string;
  theme?: ThemeConfig;
  locale?: Locale;
  componentSize?: SizeType;
  direction?: DirectionType;
  wave?: WaveConfig;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  children?: JSX.Element;
}

const baseToken = deriveToken();

const defaultConfig: ConfigContextValue = {
  prefixCls: 'ant',
  direction: 'ltr',
  componentSize: undefined,
  locale: enUS,
  token: baseToken,
  themeConfig: {},
  themeToken: {},
  themeAlgorithm: defaultAlgorithm,
  componentOverrides: {},
  getPrefixCls: (suffix, customizePrefixCls) => customizePrefixCls ?? (suffix ? `ant-${suffix}` : 'ant'),
  getPopupContainer: (triggerNode) =>
    triggerNode?.parentElement ?? (typeof document !== 'undefined' ? document.body : (undefined as any)),
};

export const ConfigContext = createContext<ConfigContextValue>(defaultConfig);

/** Access current antd-solid config. The returned object exposes reactive getters. */
export function useConfig(): ConfigContextValue {
  return useContext(ConfigContext);
}

/** Returns a reactive accessor for the derived alias token. */
export function useToken(): Accessor<AliasToken> {
  const config = useConfig();
  return () => config.token;
}

function mergeComponentOverrides(
  parent: Record<string, Record<string, any>>,
  own?: Record<string, Record<string, any>>,
): Record<string, Record<string, any>> {
  if (!own) return parent;
  const merged: Record<string, Record<string, any>> = { ...parent };
  for (const key of Object.keys(own)) {
    merged[key] = { ...(parent[key] ?? {}), ...own[key] };
  }
  return merged;
}

export function ConfigProvider(props: ConfigProviderProps) {
  const parent = useConfig();

  const mergedTheme = createMemo(() => {
    const own = props.theme;
    const inherit = own?.inherit !== false;
    const token = inherit ? { ...parent.themeToken, ...(own?.token ?? {}) } : { ...(own?.token ?? {}) };
    const algorithm = own?.algorithm ?? (inherit ? parent.themeAlgorithm : undefined) ?? defaultAlgorithm;
    const components = inherit
      ? mergeComponentOverrides(parent.componentOverrides, own?.components)
      : { ...(own?.components ?? {}) };
    return { token, algorithm, components };
  });

  const resolvedToken = createMemo(() => {
    const theme = mergedTheme();
    // Reuse parent token object when theme is untouched (important for nested locale/prefix providers).
    if (props.theme === undefined) return parent.token;
    return deriveToken(theme.token, theme.algorithm);
  });

  const prefixCls = () => props.prefixCls ?? (props.theme?.inherit === false ? 'ant' : parent.prefixCls);

  const value: ConfigContextValue = {
    get prefixCls() {
      return prefixCls();
    },
    get direction() {
      return props.direction ?? parent.direction;
    },
    get componentSize() {
      return props.componentSize ?? parent.componentSize;
    },
    get locale() {
      return props.locale ?? parent.locale;
    },
    get token() {
      return resolvedToken();
    },
    get themeConfig() {
      return props.theme ?? parent.themeConfig;
    },
    get themeToken() {
      return mergedTheme().token;
    },
    get themeAlgorithm() {
      return mergedTheme().algorithm;
    },
    get componentOverrides() {
      return mergedTheme().components;
    },
    get wave() {
      const parentWave = parent.wave;
      const ownWave = props.wave;
      if (!parentWave) return ownWave;
      if (!ownWave) return parentWave;
      return { ...parentWave, ...ownWave };
    },
    getPrefixCls(suffix?: string, customizePrefixCls?: string) {
      const p = customizePrefixCls ?? prefixCls();
      return suffix ? `${p}-${suffix}` : p;
    },
    get getPopupContainer() {
      return props.getPopupContainer ?? parent.getPopupContainer;
    },
  };

  return <ConfigContext value={value}>{props.children}</ConfigContext>;
}

/** Pure helper to compute tokens outside Solid components / in tests. */
export function getDesignToken(config?: ThemeConfig): AliasToken {
  if (!config) return deriveToken();
  return deriveToken(config.token ?? {}, config.algorithm ?? defaultAlgorithm);
}

export const theme = {
  seedToken,
  defaultPresetColors,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  getDesignToken,
  useToken,
};
