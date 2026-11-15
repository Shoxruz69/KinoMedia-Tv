import { computeHeroParallax } from '../ui/heroCarouselMath';

describe('computeHeroParallax', () => {
  const width = 360;

  it('computes initial state at progress 0', () => {
    const res = computeHeroParallax(0, width);
    expect(res.incomingTranslateX).toBe(360);
    expect(res.outgoingTranslateX).toBe(0);
    expect(res.outgoingScale).toBe(1);
    expect(res.scrimOpacity).toBe(0);
    expect(res.titleOpacity).toBe(1);
    expect(res.titleTranslateY).toBe(0);
  });

  it('computes half-way state at progress 0.5', () => {
    const res = computeHeroParallax(0.5, width);
    expect(res.incomingTranslateX).toBe(180);
    expect(res.outgoingTranslateX).toBe(-54); // -0.5 * 0.3 * 360 = -54
    expect(res.outgoingScale).toBeCloseTo(0.97); // 1 - 0.5 * 0.06
    expect(res.scrimOpacity).toBeCloseTo(0.225); // 0.5 * 0.45
    expect(res.titleOpacity).toBe(0.5);
    expect(res.titleTranslateY).toBe(-3);
  });

  it('computes completed state at progress 1.0', () => {
    const res = computeHeroParallax(1.0, width);
    expect(res.incomingTranslateX).toBe(0);
    expect(res.outgoingTranslateX).toBe(-108); // -1.0 * 0.3 * 360 = -108
    expect(res.outgoingScale).toBeCloseTo(0.94); // 1 - 1.0 * 0.06
    expect(res.scrimOpacity).toBeCloseTo(0.45);
    expect(res.titleOpacity).toBe(0);
    expect(res.titleTranslateY).toBe(-6);
  });

  it('clamps values out of bounds', () => {
    const resUnder = computeHeroParallax(-0.2, width);
    expect(resUnder.incomingTranslateX).toBe(360);
    expect(resUnder.scrimOpacity).toBe(0);

    const resOver = computeHeroParallax(1.5, width);
    expect(resOver.incomingTranslateX).toBe(0);
    expect(resOver.scrimOpacity).toBeCloseTo(0.45);
  });
});
