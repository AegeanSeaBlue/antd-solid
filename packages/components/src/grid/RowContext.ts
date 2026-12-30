import { createContext, type Accessor } from 'solid-js';

export interface RowContextValue {
  gutter: Accessor<[number | string | undefined, number | string | undefined]>;
  wrap: Accessor<boolean | undefined>;
}

export const RowContext = createContext<RowContextValue>({
  gutter: () => [undefined, undefined],
  wrap: () => undefined,
});
