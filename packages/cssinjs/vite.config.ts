import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig(({ mode }) => {
  const isSsr = mode === 'ssr';
  return {
    plugins: [solid({ solid: { generate: isSsr ? 'ssr' : 'dom', hydratable: true } })],
    build: {
      lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
      rollupOptions: {
        external: ['solid-js', '@solidjs/web', '@emotion/hash', 'stylis'],
        output: {
          dir: isSsr ? 'dist-ssr' : 'dist',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
      },
      minify: false,
      sourcemap: true,
      emptyOutDir: true,
    },
  };
});
