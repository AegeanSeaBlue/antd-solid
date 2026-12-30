import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      '@antd-solid/cssinjs': r('../../packages/cssinjs/src/index.ts'),
      '@antd-solid/foundation': r('../../packages/foundation/src/index.ts'),
      '@antd-solid/icons': r('../../packages/icons/src/index.ts'),
      'antd-solid/locale/zh_CN': r('../../packages/components/src/locale/zh_CN.ts'),
      'antd-solid/locale/en_US': r('../../packages/components/src/locale/en_US.ts'),
      'antd-solid': r('../../packages/components/src/index.ts'),
    },
  },
  server: {
    port: 5174,
    strictPort: true,
  },
});
