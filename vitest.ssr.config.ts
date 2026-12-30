import { defineConfig } from 'vitest/config';
import solid from '@solidjs/vite-plugin';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [solid()],
  resolve: {
    conditions: ['node', 'development'],
    alias: {
      '@antd-solid/cssinjs': r('./packages/cssinjs/src/index.ts'),
      '@antd-solid/foundation': r('./packages/foundation/src/index.ts'),
      '@antd-solid/icons': r('./packages/icons/src/index.ts'),
      'antd-solid': r('./packages/components/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/ssr*.test.{ts,tsx}'],
  },
});
