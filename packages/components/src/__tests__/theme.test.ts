import { describe, expect, it } from 'vitest';
import {
  compactAlgorithm,
  darkAlgorithm,
  defaultAlgorithm,
  getDesignToken,
  seedToken,
  theme,
} from '../index';

describe('theme tokens', () => {
  it('derives default tokens from seed', () => {
    const token = getDesignToken();
    expect(token.colorPrimary).toBe(seedToken.colorPrimary);
    expect(token.colorBgContainer).toBe('#ffffff');
    expect(token.controlHeight).toBe(32);
    expect(theme.getDesignToken()).toEqual(token);
  });

  it('applies dark and compact algorithms', () => {
    const dark = getDesignToken({ algorithm: darkAlgorithm });
    expect(dark.colorBgContainer).toBe('#141414');
    expect(dark.colorBgLayout).toBe('#000000');

    const compact = getDesignToken({ algorithm: compactAlgorithm });
    expect(compact.controlHeight).toBeLessThan(getDesignToken().controlHeight);
  });

  it('merges seed overrides before algorithms', () => {
    const token = getDesignToken({
      token: { colorPrimary: '#ff0000', borderRadius: 2 },
      algorithm: [defaultAlgorithm, darkAlgorithm],
    });
    expect(token.borderRadius).toBe(2);
    expect(token.colorBgContainer).toBe('#141414');
  });
});
