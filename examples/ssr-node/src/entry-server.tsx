import { generateHydrationScript, renderToString } from '@solidjs/web';
import { createCache, extractStyle, StyleProvider } from '@antd-solid/cssinjs';
import App from './App';

export interface RenderResult {
  html: string;
  styles: string;
  hydration: string;
}

/**
 * Render one request with a fresh cache, so styles never leak across requests.
 * The cache must be created per request and passed to StyleProvider.
 */
export function render(): RenderResult {
  const cache = createCache();
  const html = renderToString(() => (
    <StyleProvider cache={cache}>
      <App />
    </StyleProvider>
  ));
  const styles = extractStyle(cache);
  const hydration = generateHydrationScript();
  return { html, styles, hydration };
}
