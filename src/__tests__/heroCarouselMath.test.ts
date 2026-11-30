import {
  computeHeroParallax,
  computeCinemaWindowParallax,
  computeBookPageFlip,
  computeCurtainSlider,
  computePagingOffset,
  calculateSettledIndex,
  calculateVerticalSettledIndex,
  computeVerticalCardInterpolation,
  wrapCarouselIndex,
  calculateGestureStep,
  VERTICAL_SNAP_INTERVAL,
  DIAGONAL_SLANT_DEG,
  DIAGONAL_WIPE_DURATION_MS,
  DIAGONAL_AUTO_ADVANCE_MS,
  DIAGONAL_SWIPE_THRESHOLD_PX,
  DIAGONAL_STAGE_HEIGHT,
  DIAGONAL_SIDE_MARGIN,
  DIAGONAL_BORDER_RADIUS,
  computeDiagonalWipeGeometry,
  computeDiagonalBeamOpacity,
  calculateHorizontalSwipeStep,
} from '../ui/heroCarouselMath';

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

describe('computeCinemaWindowParallax', () => {
  const width = 360;

  it('computes initial state at progress 0 (dir = 1)', () => {
    const res = computeCinemaWindowParallax(0, width, 1);
    expect(res.incomingTranslateX).toBe(360);
    expect(res.outgoingTranslateX).toBe(0);
    expect(res.outgoingScale).toBe(1);
    expect(res.incomingImageTranslateX).toBeCloseTo(-50.4); // -1 * 360 * 0.14 = -50.4
    expect(res.incomingImageScale).toBeCloseTo(1.03);
    expect(res.outgoingImageTranslateX).toBe(0);
    expect(res.scrimOpacity).toBe(0);
    expect(res.incomingTitleOpacity).toBeCloseTo(0.35);
    expect(res.incomingTitleTranslateY).toBe(6);
    expect(res.outgoingTitleOpacity).toBe(1);
    expect(res.outgoingTitleTranslateY).toBe(0);
  });

  it('computes completed state at progress 1.0 (dir = 1)', () => {
    const res = computeCinemaWindowParallax(1.0, width, 1);
    expect(res.incomingTranslateX).toBe(0);
    expect(res.outgoingTranslateX).toBeCloseTo(-100.8); // -360 * 0.28
    expect(res.outgoingScale).toBeCloseTo(0.95);
    expect(res.incomingImageTranslateX).toBe(0);
    expect(res.incomingImageScale).toBe(1);
    expect(res.outgoingImageTranslateX).toBeCloseTo(43.2); // 360 * 0.12
    expect(res.scrimOpacity).toBeCloseTo(0.45);
    expect(res.incomingTitleOpacity).toBeCloseTo(1);
    expect(res.incomingTitleTranslateY).toBe(0);
    expect(res.outgoingTitleOpacity).toBe(0);
    expect(res.outgoingTitleTranslateY).toBe(-6);
  });
});

describe('computeBookPageFlip', () => {
  it('computes forward page-turn initial state (progress = 0, dir = 1)', () => {
    const res = computeBookPageFlip(0, 1);
    expect(res.currentPageRotateY).toBe(0);
    expect(res.nextPageRotateY).toBe(0);
    expect(res.currentPageScale).toBe(1);
    expect(res.nextPageScale).toBeCloseTo(0.985);
    expect(res.currentShadeOpacity).toBe(0);
    expect(res.nextShadeOpacity).toBeCloseTo(0.65);
    expect(res.isCurrentLeaf).toBe(true);
  });

  it('computes forward page-turn completed state (progress = 1, dir = 1)', () => {
    const res = computeBookPageFlip(1, 1);
    expect(res.currentPageRotateY).toBe(-108);
    expect(res.nextPageRotateY).toBe(0);
    expect(res.currentPageScale).toBe(1);
    expect(res.nextPageScale).toBe(1);
    expect(res.currentShadeOpacity).toBeCloseTo(0.85);
    expect(res.nextShadeOpacity).toBe(0);
    expect(res.isCurrentLeaf).toBe(true);
  });

  it('computes backward page-turn initial state (progress = 0, dir = -1)', () => {
    const res = computeBookPageFlip(0, -1);
    expect(res.currentPageRotateY).toBe(0);
    expect(res.nextPageRotateY).toBe(-108);
    expect(res.currentPageScale).toBe(1);
    expect(res.nextPageScale).toBe(1);
    expect(res.currentShadeOpacity).toBe(0);
    expect(res.nextShadeOpacity).toBeCloseTo(0.85);
    expect(res.isCurrentLeaf).toBe(false);
  });

  it('computes backward page-turn completed state (progress = 1, dir = -1)', () => {
    const res = computeBookPageFlip(1, -1);
    expect(res.currentPageRotateY).toBe(0);
    expect(res.nextPageRotateY).toBe(0);
    expect(res.currentPageScale).toBeCloseTo(0.985);
    expect(res.nextPageScale).toBe(1);
    expect(res.currentShadeOpacity).toBeCloseTo(0.55);
    expect(res.nextShadeOpacity).toBe(0);
    expect(res.isCurrentLeaf).toBe(false);
  });
});

describe('computeCurtainSlider', () => {
  const width = 360;

  it('computes forward swipe initial state (progress = 0, dir = 1)', () => {
    const res = computeCurtainSlider(0, width, 1);
    expect(res.incomingTranslateX).toBe(360);
    expect(res.outgoingTranslateX).toBe(0);
    expect(res.scrimOpacity).toBe(0);
    expect(res.incomingZIndex).toBe(20);
    expect(res.outgoingZIndex).toBe(10);
  });

  it('computes forward swipe completed state (progress = 1, dir = 1)', () => {
    const res = computeCurtainSlider(1, width, 1);
    expect(res.incomingTranslateX).toBe(0);
    expect(res.outgoingTranslateX).toBeCloseTo(-115.2); // -1 * 0.32 * 360
    expect(res.scrimOpacity).toBeCloseTo(0.45);
    expect(res.incomingZIndex).toBe(20);
    expect(res.outgoingZIndex).toBe(10);
  });

  it('computes backward swipe initial state (progress = 0, dir = -1)', () => {
    const res = computeCurtainSlider(0, width, -1);
    expect(res.incomingTranslateX).toBe(-360);
    expect(res.outgoingTranslateX).toBe(0);
    expect(res.scrimOpacity).toBe(0);
    expect(res.incomingZIndex).toBe(20);
    expect(res.outgoingZIndex).toBe(10);
  });

  it('computes backward swipe completed state (progress = 1, dir = -1)', () => {
    const res = computeCurtainSlider(1, width, -1);
    expect(res.incomingTranslateX).toBe(0);
    expect(res.outgoingTranslateX).toBeCloseTo(115.2); // 1 * 0.32 * 360
    expect(res.scrimOpacity).toBeCloseTo(0.45);
    expect(res.incomingZIndex).toBe(20);
    expect(res.outgoingZIndex).toBe(10);
  });

  it('clamps values correctly outside [0, 1]', () => {
    const resMin = computeCurtainSlider(-0.5, width, 1);
    expect(resMin.incomingTranslateX).toBe(360);
    expect(resMin.outgoingTranslateX).toBe(0);
    expect(resMin.scrimOpacity).toBe(0);

    const resMax = computeCurtainSlider(1.5, width, 1);
    expect(resMax.incomingTranslateX).toBe(0);
    expect(resMax.outgoingTranslateX).toBeCloseTo(-115.2);
    expect(resMax.scrimOpacity).toBeCloseTo(0.45);
  });
});

describe('Native Horizontal Paging Math', () => {
  const width = 390;
  const total = 5;

  it('computes exact paging offset for index', () => {
    expect(computePagingOffset(0, width)).toBe(0);
    expect(computePagingOffset(1, width)).toBe(390);
    expect(computePagingOffset(4, width)).toBe(1560);
    expect(computePagingOffset(-1, width)).toBe(0);
  });

  it('calculates settled index correctly from scroll offset', () => {
    expect(calculateSettledIndex(0, width, total)).toBe(0);
    expect(calculateSettledIndex(380, width, total)).toBe(1);
    expect(calculateSettledIndex(410, width, total)).toBe(1);
    expect(calculateSettledIndex(780, width, total)).toBe(2);
  });

  it('clamps settled index safely within [0, total - 1]', () => {
    expect(calculateSettledIndex(-100, width, total)).toBe(0);
    expect(calculateSettledIndex(3000, width, total)).toBe(4);
    expect(calculateSettledIndex(0, 0, total)).toBe(0);
  });
});

describe('CineRama Vertical Hero Banner Math', () => {
  const snap = VERTICAL_SNAP_INTERVAL; // 308 (296 + 12)
  const total = 5;

  it('calculates settled index correctly from vertical scroll offset', () => {
    expect(calculateVerticalSettledIndex(0, snap, total)).toBe(0);
    expect(calculateVerticalSettledIndex(300, snap, total)).toBe(1);
    expect(calculateVerticalSettledIndex(315, snap, total)).toBe(1);
    expect(calculateVerticalSettledIndex(616, snap, total)).toBe(2);
  });

  it('clamps vertical settled index safely within bounds', () => {
    expect(calculateVerticalSettledIndex(-100, snap, total)).toBe(0);
    expect(calculateVerticalSettledIndex(2500, snap, total)).toBe(4);
    expect(calculateVerticalSettledIndex(0, 0, total)).toBe(0);
  });

  it('computes scale and opacity correctly for active center card', () => {
    // Exactly at index 1
    const res = computeVerticalCardInterpolation(308, 1, snap);
    expect(res.scale).toBeCloseTo(1.0);
    expect(res.opacity).toBeCloseTo(1.0);
  });

  it('computes scale and opacity correctly for adjacent peeking cards', () => {
    // When scroll is at index 0 (scrollY = 0), card 1 is one interval away
    const res = computeVerticalCardInterpolation(0, 1, snap);
    expect(res.scale).toBeCloseTo(0.90);
    expect(res.opacity).toBeCloseTo(0.58);
  });

  it('computes smooth half-way transition during vertical swipe', () => {
    const res = computeVerticalCardInterpolation(154, 1, snap); // half-way to card 1
    expect(res.scale).toBeCloseTo(0.95);
    expect(res.opacity).toBeCloseTo(0.79);
  });

  describe('wrapCarouselIndex', () => {
    it('wraps positive indices correctly within [0, total - 1]', () => {
      expect(wrapCarouselIndex(0, 5)).toBe(0);
      expect(wrapCarouselIndex(4, 5)).toBe(4);
      expect(wrapCarouselIndex(5, 5)).toBe(0);
      expect(wrapCarouselIndex(6, 5)).toBe(1);
      expect(wrapCarouselIndex(12, 5)).toBe(2);
    });

    it('wraps negative indices correctly into positive modulo range', () => {
      expect(wrapCarouselIndex(-1, 5)).toBe(4);
      expect(wrapCarouselIndex(-2, 5)).toBe(3);
      expect(wrapCarouselIndex(-5, 5)).toBe(0);
      expect(wrapCarouselIndex(-6, 5)).toBe(4);
    });

    it('handles zero or negative total safely', () => {
      expect(wrapCarouselIndex(3, 0)).toBe(0);
      expect(wrapCarouselIndex(3, -5)).toBe(0);
    });
  });

  describe('calculateGestureStep (Single-Step Gesture Enforcer)', () => {
    it('advances forward (+1) on upward swipe past distance threshold', () => {
      expect(calculateGestureStep(-40, 0)).toBe(1);
      expect(calculateGestureStep(-100, 0)).toBe(1);
    });

    it('advances forward (+1) on fast upward flick regardless of small distance', () => {
      expect(calculateGestureStep(-10, -0.4)).toBe(1);
    });

    it('advances backward (-1) on downward swipe past distance threshold', () => {
      expect(calculateGestureStep(40, 0)).toBe(-1);
      expect(calculateGestureStep(120, 0)).toBe(-1);
    });

    it('advances backward (-1) on fast downward flick regardless of small distance', () => {
      expect(calculateGestureStep(10, 0.4)).toBe(-1);
    });

    it('returns 0 (snap back) when swipe does not meet distance or velocity thresholds', () => {
      expect(calculateGestureStep(15, 0.1)).toBe(0);
      expect(calculateGestureStep(-20, -0.15)).toBe(0);
      expect(calculateGestureStep(0, 0)).toBe(0);
    });

    it('strictly guarantees return value is only -1, 0, or 1 (never skips multiple slides)', () => {
      // Even on huge drag or crazy velocity, returns strictly 1 or -1
      expect(calculateGestureStep(-1000, -5.0)).toBe(1);
      expect(calculateGestureStep(1000, 5.0)).toBe(-1);
    });
  });
});

describe('Diagonal IMAX Hero Banner Geometry & Controls', () => {
  it('enforces exact design specification constants', () => {
    expect(DIAGONAL_SIDE_MARGIN).toBe(14);
    expect(DIAGONAL_BORDER_RADIUS).toBe(26);
    expect(DIAGONAL_STAGE_HEIGHT).toBe(306);
    expect(DIAGONAL_WIPE_DURATION_MS).toBe(620);
    expect(DIAGONAL_AUTO_ADVANCE_MS).toBe(3000);
    expect(DIAGONAL_SWIPE_THRESHOLD_PX).toBe(40);
    expect(DIAGONAL_SLANT_DEG).toBe(14);
  });

  it('computes forward (+1) diagonal wipe geometry aligned with light beam', () => {
    const geom = computeDiagonalWipeGeometry(362, 306, 1);
    expect(geom.angleDeg).toBe(14);
    expect(geom.maskWidth).toBeGreaterThan(geom.maxExtent * 2);
    // Active right clipping edge (u + maskWidth / 2) matches beam translateX at t=0 and t=1
    expect(geom.maskStartTranslateX + geom.maskWidth / 2).toBeCloseTo(
      geom.beamStartTranslateX
    );
    expect(geom.maskEndTranslateX + geom.maskWidth / 2).toBeCloseTo(
      geom.beamEndTranslateX
    );
    expect(geom.beamStartTranslateX).toBeLessThan(0);
    expect(geom.beamEndTranslateX).toBeGreaterThan(0);
  });

  it('computes backward (-1) diagonal wipe geometry aligned with light beam', () => {
    const geom = computeDiagonalWipeGeometry(362, 306, -1);
    expect(geom.angleDeg).toBe(-14);
    // Active left clipping edge (u - maskWidth / 2) matches beam translateX at t=0 and t=1
    expect(geom.maskStartTranslateX - geom.maskWidth / 2).toBeCloseTo(
      geom.beamStartTranslateX
    );
    expect(geom.maskEndTranslateX - geom.maskWidth / 2).toBeCloseTo(
      geom.beamEndTranslateX
    );
    expect(geom.beamStartTranslateX).toBeGreaterThan(0);
    expect(geom.beamEndTranslateX).toBeLessThan(0);
  });

  it('computes soft translucent white light beam bell-curve opacity', () => {
    expect(computeDiagonalBeamOpacity(0)).toBeCloseTo(0);
    expect(computeDiagonalBeamOpacity(0.5)).toBeCloseTo(0.9);
    expect(computeDiagonalBeamOpacity(1)).toBeCloseTo(0, 5);
    expect(computeDiagonalBeamOpacity(-0.5)).toBeCloseTo(0);
    expect(computeDiagonalBeamOpacity(1.5)).toBeCloseTo(0, 5);
  });

  it('evaluates horizontal touch/mouse drag steps cleanly (40px threshold)', () => {
    expect(calculateHorizontalSwipeStep(-45, 0)).toBe(1);
    expect(calculateHorizontalSwipeStep(45, 0)).toBe(-1);
    expect(calculateHorizontalSwipeStep(-12, -0.45)).toBe(1);
    expect(calculateHorizontalSwipeStep(12, 0.45)).toBe(-1);
    expect(calculateHorizontalSwipeStep(-5, 0)).toBe(0);
    expect(calculateHorizontalSwipeStep(8, 0.05)).toBe(0);
  });
});
