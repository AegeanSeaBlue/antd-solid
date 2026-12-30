import { genStyleHooks, type StyleToken } from '../../_cssinjs';
import type { WaveEffectInfo } from '../../theme/interface';
import styleFn from './style';

export const useWaveStyle = genStyleHooks('Wave', styleFn as (token: StyleToken) => any, {
  prefixName: 'wave',
});

export function isValidWaveColor(color: unknown): color is string {
  if (!color || typeof color !== 'string') return false;
  return (
    color !== '#fff' &&
    color !== '#ffffff' &&
    color !== 'rgb(255, 255, 255)' &&
    color !== 'rgba(255, 255, 255, 1)' &&
    !/rgba\((?:\d*, ){3}0\)/i.test(color) &&
    !/^#(?:[0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(color) &&
    color !== 'transparent' &&
    color !== 'canvastext'
  );
}

export function getTargetWaveColor(node: HTMLElement, colorSource?: string | null): string | null {
  const win = node.ownerDocument?.defaultView;
  if (!win) return null;
  const style = win.getComputedStyle(node);
  const { borderTopColor, borderColor, backgroundColor } = style;
  if (colorSource) {
    const source = (style as unknown as Record<string, string>)[colorSource];
    if (isValidWaveColor(source)) return source;
  }
  return [borderTopColor, borderColor, backgroundColor].find(isValidWaveColor) ?? null;
}

function toNumber(value: string | number | undefined): number {
  const n = typeof value === 'number' ? value : Number.parseFloat(value ?? '');
  return Number.isNaN(n) ? 0 : n;
}

function syncWavePos(
  wave: HTMLElement,
  target: HTMLElement,
  color: string | null,
  rootPrefixCls: string,
): void {
  const win = target.ownerDocument?.defaultView;
  if (!win) return;
  const nodeStyle = win.getComputedStyle(target);
  const isStatic = nodeStyle.position === 'static';
  const borderLeftWidth = toNumber(nodeStyle.borderLeftWidth);
  const borderTopWidth = toNumber(nodeStyle.borderTopWidth);
  const left = isStatic ? target.offsetLeft : -borderLeftWidth;
  const top = isStatic ? target.offsetTop : -borderTopWidth;
  const width = target.offsetWidth;
  const height = target.offsetHeight;
  const radii = [
    nodeStyle.borderTopLeftRadius,
    nodeStyle.borderTopRightRadius,
    nodeStyle.borderBottomRightRadius,
    nodeStyle.borderBottomLeftRadius,
  ].map((radius) => toNumber(radius));

  wave.style.left = `${left}px`;
  wave.style.top = `${top}px`;
  wave.style.width = `${width}px`;
  wave.style.height = `${height}px`;
  wave.style.borderRadius = radii.map((radius) => `${radius}px`).join(' ');
  if (color) {
    wave.style.setProperty(`--${rootPrefixCls}-wave-color`, color);
  }
}

/**
 * Solid 2 port of antd's Wave effect. The returned wave node lives inside the
 * target element (which must be positioned, e.g. `.ant-btn` is `relative`) and
 * animates a `box-shadow` halo with the same timings/easing as antd v6.
 */
export function showWaveEffect(target: HTMLElement, info: WaveEffectInfo): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const doc = target.ownerDocument ?? document;
  const win = doc.defaultView ?? window;
  const rootPrefixCls = info.rootPrefixCls || 'ant';
  const color = info.color ?? getTargetWaveColor(target, info.colorSource);
  const wave = doc.createElement('div');
  wave.className = [
    info.className,
    'wave-motion-appear',
    info.quick ? 'wave-quick' : '',
  ]
    .filter(Boolean)
    .join(' ');

  target.insertBefore(wave, target.firstChild);
  syncWavePos(wave, target, color, rootPrefixCls);

  let removed = false;
  let rafId = 0;
  let timer = 0;
  let resizeObserver: ResizeObserver | undefined;

  const remove = () => {
    if (removed) return;
    removed = true;
    if (rafId) {
      if (typeof win.cancelAnimationFrame === 'function') win.cancelAnimationFrame(rafId);
      else win.clearTimeout(rafId);
    }
    resizeObserver?.disconnect();
    win.clearTimeout(timer);
    wave.removeEventListener('transitionend', onTransitionEnd);
    wave.remove();
  };

  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === wave && event.propertyName === 'opacity') remove();
  };

  const nextFrame = (callback: () => void): number => {
    if (typeof win.requestAnimationFrame === 'function') {
      return win.requestAnimationFrame(callback);
    }
    return win.setTimeout(callback, 16);
  };

  wave.addEventListener('transitionend', onTransitionEnd);
  rafId = nextFrame(() => {
    if (removed) return;
    syncWavePos(wave, target, color, rootPrefixCls);
    rafId = nextFrame(() => {
      if (!removed) wave.classList.add('wave-motion-appear-active');
    });
  });

  if (typeof win.ResizeObserver !== 'undefined') {
    resizeObserver = new win.ResizeObserver(() => {
      if (!removed) syncWavePos(wave, target, color, rootPrefixCls);
    });
    resizeObserver.observe(target);
  }

  // Matches antd CSSMotion's `motionDeadline: 5000` fallback cleanup.
  timer = win.setTimeout(remove, 5100);
}
