import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig(({ mode }) => {
  const isSsr = mode === 'ssr';
  return {
    plugins: [solid({ solid: { generate: isSsr ? 'ssr' : 'dom', hydratable: true } })],
    build: {
      lib: {
        entry: {
          index: 'src/index.ts',
          'button/index': 'src/button/index.ts',
          'input/index': 'src/input/index.ts',
          'typography/index': 'src/typography/index.ts',
          'space/index': 'src/space/index.ts',
          'flex/index': 'src/flex/index.ts',
          'divider/index': 'src/divider/index.ts',
          'layout/index': 'src/layout/index.ts',
          'grid/index': 'src/grid/index.ts',
          'splitter/index': 'src/splitter/index.ts',
          'masonry/index': 'src/masonry/index.ts',
          'empty/index': 'src/empty/index.ts',
          'tag/index': 'src/tag/index.ts',
          'badge/index': 'src/badge/index.ts',
          'avatar/index': 'src/avatar/index.ts',
          'card/index': 'src/card/index.ts',
          'descriptions/index': 'src/descriptions/index.ts',
          'collapse/index': 'src/collapse/index.ts',
          'image/index': 'src/image/index.ts',
          'carousel/index': 'src/carousel/index.ts',
          'app/index': 'src/app/index.ts',
          'alert/index': 'src/alert/index.ts',
          'progress/index': 'src/progress/index.ts',
          'result/index': 'src/result/index.ts',
          'skeleton/index': 'src/skeleton/index.ts',
          'spin/index': 'src/spin/index.ts',
          'watermark/index': 'src/watermark/index.ts',
          'config-provider/index': 'src/config-provider/index.ts',
          'theme/index': 'src/theme/index.ts',
          'locale/index': 'src/locale/index.ts',
          'locale/zh_CN': 'src/locale/zh_CN.ts',
          'locale/en_US': 'src/locale/en_US.ts',
        },
        formats: ['es'],
      },
      rollupOptions: {
        external: [
          'solid-js',
          '@solidjs/web',
          /^@antd-solid\//,
          '@ant-design/colors',
          '@ant-design/fast-color',
        ],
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
