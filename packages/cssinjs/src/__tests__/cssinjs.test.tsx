import { describe, expect, it } from 'vitest';
import { createSignal } from 'solid-js';
import { render } from '@solidjs/testing-library';
import {
  StyleProvider,
  createCache,
  extractStyle,
  serializeStyle,
  useStyleRegister,
  type CSSObject,
} from '../index';

function Box(props: { color?: string }) {
  const hashId = useStyleRegister(
    () => ({ key: 'Box', hashId: `css-${props.color ?? 'red'}` }),
    () => ({
      '.box': {
        color: props.color ?? 'red',
        marginTop: 8,
        opacity: 0.5,
        '&:hover': { color: 'blue' },
        '@media (min-width: 768px)': { paddingInline: 12 },
      },
    }),
  );
  return <div class={[hashId(), 'box']} />;
}

describe('@antd-solid/cssinjs', () => {
  it('serializes CSS objects with hash scoping, px units and nesting', () => {
    const css = serializeStyle(
      {
        '.btn': {
          paddingTop: 8,
          lineHeight: 1.5,
          opacity: 0.5,
          '&:hover': { color: 'red' },
          '@media (min-width: 600px)': { paddingTop: 12 },
        },
      },
      'css-abc',
    );
    expect(css).toContain(':where(.css-abc).btn');
    expect(css).toContain('padding-top:8px');
    expect(css).toContain('line-height:1.5');
    expect(css).toContain('opacity:0.5');
    expect(css).toContain(':where(.css-abc).btn:hover');
    expect(css).toContain('@media (min-width: 600px)');
    expect(css).toContain('padding-top:12px');
  });

  it('registers styles into the cache and injects a style tag in the browser', () => {
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <Box />
      </StyleProvider>
    ));
    expect(container.querySelector('.box')?.className).toContain('css-red');
    const style = document.head.querySelector('style[data-css-hash="Box:css-red"]');
    expect(style?.textContent).toContain('color:red');

    const plain = extractStyle(cache, true);
    expect(plain).toContain('color:red');
    const html = extractStyle(cache);
    expect(html).toContain('<style data-rc-order="prepend" data-css-hash="Box:css-red"');
  });

  it('keeps caches isolated', () => {
    const cacheA = createCache();
    const cacheB = createCache();
    render(() => (
      <StyleProvider cache={cacheA}>
        <Box color="green" />
      </StyleProvider>
    ));
    expect(extractStyle(cacheA, true)).toContain('color:green');
    expect(extractStyle(cacheB, true)).toBe('');
  });

  it('reacts to style input changes and registers new hashes', async () => {
    const [color, setColor] = createSignal('red');
    const cache = createCache();
    const { container } = render(() => (
      <StyleProvider cache={cache}>
        <Box color={color()} />
      </StyleProvider>
    ));
    expect(container.querySelector('.box')?.className).toContain('css-red');
    setColor('purple');
    await Promise.resolve();
    expect(container.querySelector('.box')?.className).toContain('css-purple');
    expect(extractStyle(cache, true)).toContain('color:purple');
  });
});
