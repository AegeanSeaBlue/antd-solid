import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../../theme/interface';

/**
 * Wave halo style ported from antd v6 (`components/_util/wave/style.ts`).
 * `componentCls` is the wave class (e.g. `.ant-wave`); the actual color is
 * provided through the `--ant-wave-color` custom property by `showWaveEffect`.
 */
export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    colorPrimary,
    motionEaseOutCirc,
    motionDurationSlow,
    motionEaseInOut,
    rootPrefixCls,
  } = token;
  const waveColor = `var(--${rootPrefixCls}-wave-color, ${colorPrimary})`;

  return {
    [componentCls]: {
      position: 'absolute',
      background: 'transparent',
      pointerEvents: 'none',
      boxSizing: 'border-box',
      color: waveColor,
      boxShadow: '0 0 0 0 currentcolor',
      opacity: 0.2,

      '&.wave-motion-appear': {
        transition: [
          `box-shadow 0.4s ${motionEaseOutCirc}`,
          `opacity 2s ${motionEaseOutCirc}`,
        ].join(','),
        '&-active': {
          boxShadow: '0 0 0 6px currentcolor',
          opacity: 0,
        },
        '&.wave-quick': {
          transition: [
            `box-shadow ${motionDurationSlow} ${motionEaseInOut}`,
            `opacity ${motionDurationSlow} ${motionEaseInOut}`,
          ].join(','),
        },
      },
    },
  };
}
