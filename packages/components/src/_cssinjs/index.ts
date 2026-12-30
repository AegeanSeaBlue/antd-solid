import { createMemo } from 'solid-js';
import { hashString, useStyleRegister, type CSSObject } from '@antd-solid/cssinjs';
import { useConfig } from '../theme/context';
import type { AliasToken } from '../theme/interface';

export interface StyleHookOptions {
  /** Default suffix passed to ConfigProvider prefixCls (`btn`, `input`, ...). */
  prefixName?: string;
  /** Class name suffix (`button` -> `.ant-btn`? keep explicit). */
  componentClsName?: string;
  prepareComponentToken?: (token: AliasToken) => Record<string, any>;
}

export type StyleToken = AliasToken & Record<string, any>;

/**
 * Solid 2 port of antd's `genStyleHooks`.
 * Styles are registered through `useStyleRegister` inside a memo and become
 * available synchronously during SSR. The returned `hashId` accessor must be
 * read in JSX (usually inside `class`) so registration executes.
 */
export function genStyleHooks(
  componentName: string,
  styleFn: (token: StyleToken) => CSSObject,
  options: StyleHookOptions = {},
) {
  const prefixName = options.prefixName ?? componentName.toLowerCase();

  return function useStyle(getPrefixCls?: () => string | undefined) {
    const config = useConfig();

    const prefixCls = createMemo(() => config.getPrefixCls(prefixName, getPrefixCls?.()));

    const token = createMemo<StyleToken>(() => {
      const base = config.token;
      const prepared = options.prepareComponentToken?.(base) ?? {};
      const override = config.componentOverrides[componentName] ?? {};
      const prefix = prefixCls();
      const rootPrefix = config.prefixCls;
      return {
        ...base,
        ...prepared,
        ...override,
        themeToken: base,
        prefixCls: prefix,
        rootPrefixCls: rootPrefix,
        antCls: `.${rootPrefix}`,
        componentCls: `.${prefix}`,
        iconCls: `.anticon`,
      } as StyleToken;
    });

    const rawHash = createMemo(() => {
      const t = token();
      // Component-level overrides are already merged into token; keep hash stable & unique.
      return `css-${hashString(componentName + JSON.stringify(t))}`;
    });

    const hashId = useStyleRegister(
      () => ({ key: componentName, hashId: rawHash() }),
      () => styleFn(token()),
    );

    return { prefixCls, token, hashId };
  };
}
