import type { JSX } from '@solidjs/web';

export type CSSPrimitive = string | number | null | undefined | false;

export interface CSSObject {
  [key: string]: CSSPrimitive | CSSObject | CSSObject[];
}

export interface StyleInfo {
  /** Logical style bucket key, e.g. component name. */
  key: string;
  /** Class hash id placed on the component root element, e.g. `css-1a2b3c`. */
  hashId: string;
}

export interface Cache {
  readonly id: number;
  /** styleKey -> serialized CSS text */
  styles: Map<string, string>;
  /** styleKey -> style element (client only) */
  elements: Map<string, HTMLStyleElement>;
}

export interface StyleContextValue {
  cache: Cache;
  container?: Element | (() => Element);
  nonce?: string;
}

export interface StyleProviderProps {
  cache?: Cache;
  container?: Element | (() => Element);
  nonce?: string;
  children?: JSX.Element;
}
