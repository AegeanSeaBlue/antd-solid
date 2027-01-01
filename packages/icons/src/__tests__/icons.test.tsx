import { describe, expect, it } from 'vitest';
import { render } from '@solidjs/testing-library';
import { LoadingOutlined, SearchOutlined } from '../index';

describe('@antd-solid/icons', () => {
  it('renders svg icons with base classes and content', () => {
    const { container } = render(() => <SearchOutlined />);
    const span = container.querySelector('.anticon.anticon-search')!;
    expect(span).toBeTruthy();
    const svg = span.querySelector('svg')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 1024 1024');
    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.innerHTML).toContain('path');
  });

  it('supports spin, rotate, title, color and style', () => {
    const { container } = render(() => (
      <LoadingOutlined spin rotate={45} color="red" title="Loading" style="margin: 4px" />
    ));
    const span = container.querySelector('.anticon-loading') as HTMLElement;
    expect(span.getAttribute('title')).toBe('Loading');
    expect(span.style.margin).toBe('4px');
    const svg = span.querySelector('svg')!;
    expect(svg.getAttribute('fill')).toBe('red');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.style.transform).toContain('rotate(45deg)');
    expect(svg.innerHTML).toContain('animateTransform');
    // Rotation must target an inner <g> in SVG user units; animating the outer
    // <svg> rotates it around CSS-pixel coordinates and makes it orbit/clip.
    const group = svg.querySelector('g');
    expect(group).toBeTruthy();
    expect(group?.querySelector('animateTransform')).toBeTruthy();
  });
});
