import { createContext, createMemo, useContext, type Accessor } from 'solid-js'; // createMemo used in useStyleRegister
import { getDefaultCache, registerStyle } from './cache';
import { serializeStyle } from './serialize';
import type { CSSObject, StyleContextValue, StyleInfo, StyleProviderProps } from './types';

const StyleContext = createContext<StyleContextValue>({
  cache: getDefaultCache(),
});

export function StyleProvider(props: StyleProviderProps) {
  // Reactive getters keep the context value itself stable while props update.
  const value: StyleContextValue = {
    get cache() {
      return props.cache ?? getDefaultCache();
    },
    get container() {
      return props.container;
    },
    get nonce() {
      return props.nonce;
    },
  };

  return <StyleContext value={value}>{props.children}</StyleContext>;
}

export function useStyleContext(): Accessor<StyleContextValue> {
  const ctx = useContext(StyleContext);
  return () => ctx;
}

/**
 * Register CSS-in-JS style reactively.
 *
 * The style computation and registration run inside `createMemo` so that:
 * - it is reactive to token/theme/props changes on the client;
 * - it executes synchronously during SSR render (no effects on the server),
 *   making styles available to `extractStyle(cache)`.
 *
 * Returns an accessor for the generated hash class. Read it in JSX (e.g.
 * `class={[hash(), 'ant-btn']}`) so the memo is computed during render.
 */
export function useStyleRegister(
  info: () => StyleInfo,
  styleFn: () => CSSObject,
): Accessor<string> {
  const ctx = useContext(StyleContext);

  return createMemo(() => {
    const { key, hashId } = info();
    const style = styleFn();
    const css = serializeStyle(style, hashId);
    registerStyle({
      cache: ctx.cache,
      hashId,
      key,
      css,
      container: ctx.container,
      nonce: ctx.nonce,
    });
    return hashId;
  });
}
