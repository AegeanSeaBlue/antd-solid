import { createEffect, createSignal, type Accessor } from 'solid-js';
import { useConfig } from '../theme/context';
import type { AliasToken } from '../theme/interface';
import { isPlainObject } from '../_util/is';

export const responsiveArray = ['xxxl', 'xxl', 'xl', 'lg', 'md', 'sm', 'xs'] as const;
export type Breakpoint = (typeof responsiveArray)[number];
export type BreakpointMap = Record<Breakpoint, string>;
export type ScreenMap = Partial<Record<Breakpoint, boolean>>;
export type ResponsiveLike<T> = Partial<Record<Breakpoint, T>>;

export const responsiveArrayReversed = [...responsiveArray].reverse();

export function getResponsiveMap(token: AliasToken): BreakpointMap {
  return {
    xs: `(max-width: ${token.screenXSMax}px)`,
    sm: `(min-width: ${token.screenSM}px)`,
    md: `(min-width: ${token.screenMD}px)`,
    lg: `(min-width: ${token.screenLG}px)`,
    xl: `(min-width: ${token.screenXL}px)`,
    xxl: `(min-width: ${token.screenXXL}px)`,
    xxxl: `(min-width: ${token.screenXXXL}px)`,
  };
}

function matchAll(responsiveMap: BreakpointMap): ScreenMap {
  const result: ScreenMap = {};
  for (const breakpoint of responsiveArray) {
    try {
      result[breakpoint] = window.matchMedia(responsiveMap[breakpoint]).matches;
    } catch {
      result[breakpoint] = false;
    }
  }
  return result;
}

/**
 * Solid-first breakpoint observer.
 *
 * - SSR and the initial client render return `defaultScreens` (hydration safe).
 * - On the client the media queries are subscribed after mount and update
 *   reactively whenever the viewport crosses a breakpoint.
 * - `enabled` can be a getter so consumers can lazily subscribe only when
 *   responsive props are actually used (matching antd Row's behavior).
 */
export function useBreakpointInternal(
  refreshOnChange = true,
  defaultScreens: ScreenMap | null = {},
  enabled: boolean | (() => boolean) = true,
): Accessor<ScreenMap | null> {
  const config = useConfig();
  const [screens, setScreens] = createSignal<ScreenMap | null>(defaultScreens);

  if (refreshOnChange) {
    createEffect(
      () => {
        const isEnabled = typeof enabled === 'function' ? enabled() : enabled;
        // Only subscribe to theme token changes while breakpoints are enabled.
        return { isEnabled, token: isEnabled ? config.token : null };
      },
      ({ isEnabled, token }) => {
        if (!isEnabled || !token || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
          setScreens(defaultScreens);
          return;
        }
        const responsiveMap = getResponsiveMap(token);
        const current: ScreenMap = { ...(defaultScreens ?? {}) };
        const handlers: Array<{
          mql: MediaQueryList;
          listener: (event: MediaQueryListEvent) => void;
        }> = [];

        for (const breakpoint of responsiveArray) {
          const query = responsiveMap[breakpoint];
          let mql: MediaQueryList;
          try {
            mql = window.matchMedia(query);
          } catch {
            continue;
          }
          const listener = (event: MediaQueryListEvent) => {
            current[breakpoint] = event.matches;
            setScreens({ ...current });
          };
          if (typeof mql.addEventListener === 'function') {
            mql.addEventListener('change', listener);
          } else if (typeof (mql as any).addListener === 'function') {
            (mql as any).addListener(listener);
          }
          current[breakpoint] = mql.matches;
          handlers.push({ mql, listener });
        }

        setScreens({ ...current });

        return () => {
          for (const { mql, listener } of handlers) {
            if (typeof mql.removeEventListener === 'function') {
              mql.removeEventListener('change', listener);
            } else if (typeof (mql as any).removeListener === 'function') {
              (mql as any).removeListener(listener);
            }
          }
        };
      },
    );
  }

  return screens;
}

const EMPTY_SCREENS: ScreenMap = {};

/** Public `Grid.useBreakpoint()` accessor hook. */
export function useBreakpoint(): Accessor<ScreenMap> {
  const screens = useBreakpointInternal(true, EMPTY_SCREENS, true);
  return () => screens() ?? EMPTY_SCREENS;
}

export type Gutter = number | string | undefined | Partial<Record<Breakpoint, number | string>>;

/** Resolve antd's gutter (number / string / responsive map / tuple) for screens. */
export function useGutter(
  gutter: Gutter | [Gutter, Gutter] | undefined,
  screens: ScreenMap | null | undefined,
): [number | string | undefined, number | string | undefined] {
  const results: [number | string | undefined, number | string | undefined] = [undefined, undefined];
  const normalizedGutter = Array.isArray(gutter) ? gutter : [gutter, undefined];
  // By default treat all breakpoints as matched when screens is null/undefined.
  const mergedScreens: ScreenMap = screens ?? {
    xs: true,
    sm: true,
    md: true,
    lg: true,
    xl: true,
    xxl: true,
    xxxl: true,
  };

  normalizedGutter.forEach((g, index) => {
    if (isPlainObject(g)) {
      for (const breakpoint of responsiveArray) {
        if (mergedScreens[breakpoint] && (g as any)[breakpoint] !== undefined) {
          results[index] = (g as any)[breakpoint];
          break;
        }
      }
    } else {
      results[index] = g as number | string | undefined;
    }
  });
  return results;
}

export { matchAll };
