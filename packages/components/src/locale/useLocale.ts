import type { Accessor } from 'solid-js';
import { useConfig } from '../theme/context';
import type { Locale } from '../theme/interface';

/**
 * Returns a reactive accessor for a component's locale messages.
 * Falls back to the shared `common` section and then a static fallback.
 */
export function useLocale(componentName?: string, fallback: Record<string, any> = {}): Accessor<Record<string, any>> {
  const config = useConfig();
  const original = () => config.locale;
  return () => {
    const locale: Locale = original();
    const common = (locale?.common ?? {}) as Record<string, any>;
    const component = componentName ? ((locale?.[componentName] as Record<string, any>) ?? {}) : {};
    return { ...fallback, ...common, ...component, locale: locale?.locale };
  };
}
