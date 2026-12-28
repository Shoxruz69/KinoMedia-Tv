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
  POPOUT_SIDE_MARGIN,
  POPOUT_TOP_HEADROOM,
  POPOUT_BORDER_RADIUS,
  POPOUT_CUTOUT_OVERFLOW_PX,
  POPOUT_FALLBACK_OVERFLOW_PX,
  POPOUT_SWIPE_THRESHOLD_PX,
  POPOUT_SWIPE_VELOCITY_THRESHOLD,
  POPOUT_AUTO_ADVANCE_MS,
  POPOUT_FOREGROUND_PARALLAX,
  calculatePopOutSwipeStep,
  computePopOutCardParallax,
  FAN_BANNER_HEIGHT,
  FAN_BANNER_RADIUS,
  FAN_CARD_HEIGHT,
  FAN_PIVOT_MULTIPLIER,
  FAN_ROTATION_DEG_PER_CARD,
  FAN_DRAG_WIDTH_RATIO,
  FAN_SNAP_THRESHOLD_CARDS,
  FAN_SNAP_DURATION_MS,
  computeFanWrappedDistance,
  computeFanCardTransform,
  computeFanDragPosition,
  computeFanSnapTarget,
  formatFanDuration,
  ACCORDION_BANNER_HEIGHT,
  ACCORDION_CARD_GAP,
  ACCORDION_CARD_RADIUS,
  ACCORDION_MAX_ITEMS,
  ACCORDION_ACTIVE_RATIO,
  ACCORDION_DRAG_WIDTH_RATIO,
  ACCORDION_SNAP_THRESHOLD_CARDS,
  ACCORDION_SNAP_DURATION_MS,
  computeAccordionDimensions,
  computeAccordionCardMetrics,
  computeAccordionDragPosition,
  computeAccordionSnapTarget,
  hitTestAccordionCardIndex,
} from '../ui/heroCarouselMath';
import {
  HYBRID_GLASS_MIN_INTENSITY,
  HYBRID_GLASS_MAX_INTENSITY,
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BADGE_FALLBACK_BG,
  HYBRID_GLASS_BADGE_BORDER_COLOR,
  HYBRID_GLASS_HEADER_SCROLL_THRESHOLD,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
} from '../ui/hybridGlassSupport';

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

  it('computes forward (+1, swipe Right -> Left) diagonal wipe geometry sweeping Right -> Left', () => {
    const geom = computeDiagonalWipeGeometry(362, 306, 1);
    expect(geom.angleDeg).toBe(14);
    expect(geom.maskWidth).toBeGreaterThan(geom.maxExtent * 2);
    // Active left clipping edge (u - maskWidth / 2) matches beam translateX at t=0 (Right) and t=1 (Left)
    expect(geom.maskStartTranslateX - geom.maskWidth / 2).toBeCloseTo(
      geom.beamStartTranslateX
    );
    expect(geom.maskEndTranslateX - geom.maskWidth / 2).toBeCloseTo(
      geom.beamEndTranslateX
    );
    // Starts at Right (+maxExtent) and sweeps to Left (-maxExtent) matching finger moving left
    expect(geom.beamStartTranslateX).toBeGreaterThan(0);
    expect(geom.beamEndTranslateX).toBeLessThan(0);
  });

  it('computes backward (-1, swipe Left -> Right) diagonal wipe geometry sweeping Left -> Right', () => {
    const geom = computeDiagonalWipeGeometry(362, 306, -1);
    expect(geom.angleDeg).toBe(-14);
    // Active right clipping edge (u + maskWidth / 2) matches beam translateX at t=0 (Left) and t=1 (Right)
    expect(geom.maskStartTranslateX + geom.maskWidth / 2).toBeCloseTo(
      geom.beamStartTranslateX
    );
    expect(geom.maskEndTranslateX + geom.maskWidth / 2).toBeCloseTo(
      geom.beamEndTranslateX
    );
    // Starts at Left (-maxExtent) and sweeps to Right (+maxExtent) matching finger moving right
    expect(geom.beamStartTranslateX).toBeLessThan(0);
    expect(geom.beamEndTranslateX).toBeGreaterThan(0);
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
    expect(calculateHorizontalSwipeStep(-40, 0)).toBe(1);
    expect(calculateHorizontalSwipeStep(40, 0)).toBe(-1);
    // Decisive distance drag wins over finger-lift velocity jitter
    expect(calculateHorizontalSwipeStep(-45, 0.35)).toBe(1);
    expect(calculateHorizontalSwipeStep(45, -0.35)).toBe(-1);
    expect(calculateHorizontalSwipeStep(-12, -0.45)).toBe(1);
    expect(calculateHorizontalSwipeStep(12, 0.45)).toBe(-1);
    expect(calculateHorizontalSwipeStep(-5, 0)).toBe(0);
    expect(calculateHorizontalSwipeStep(8, 0.05)).toBe(0);
  });
});

describe('Winner #04 — 3D Pop-Out Hero Card Physics & Parallax', () => {
  it('enforces exact design specification constants', () => {
    expect(POPOUT_SIDE_MARGIN).toBe(14);
    expect(POPOUT_TOP_HEADROOM).toBe(34);
    expect(POPOUT_BORDER_RADIUS).toBe(26);
    expect(POPOUT_CUTOUT_OVERFLOW_PX).toBe(34);
    expect(POPOUT_FALLBACK_OVERFLOW_PX).toBe(20);
    expect(POPOUT_SWIPE_THRESHOLD_PX).toBe(42);
    expect(POPOUT_SWIPE_VELOCITY_THRESHOLD).toBe(0.35);
    expect(POPOUT_AUTO_ADVANCE_MS).toBe(4000);
    expect(POPOUT_FOREGROUND_PARALLAX).toBe(1.28);
  });

  it('enforces natural 1:1 swipe direction: dx <= -42 -> +1 (next), dx >= 42 -> -1 (prev)', () => {
    // Swipe Right -> Left (finger moves left) => Next slide (+1)
    expect(calculatePopOutSwipeStep(-42, 0)).toBe(1);
    expect(calculatePopOutSwipeStep(-120, 0)).toBe(1);
    expect(calculatePopOutSwipeStep(-10, -0.4)).toBe(1);

    // Swipe Left -> Right (finger moves right) => Previous slide (-1)
    expect(calculatePopOutSwipeStep(42, 0)).toBe(-1);
    expect(calculatePopOutSwipeStep(120, 0)).toBe(-1);
    expect(calculatePopOutSwipeStep(10, 0.4)).toBe(-1);

    // Distance commit takes priority over finger-lift velocity jitter
    expect(calculatePopOutSwipeStep(-50, 0.5)).toBe(1);
    expect(calculatePopOutSwipeStep(50, -0.5)).toBe(-1);

    // Small drags below threshold snap back (0)
    expect(calculatePopOutSwipeStep(0, 0)).toBe(0);
    expect(calculatePopOutSwipeStep(-41, -0.2)).toBe(0);
    expect(calculatePopOutSwipeStep(41, 0.2)).toBe(0);
  });

  it('computes 1.28x 3D foreground depth parallax during left drag (Next slide from right)', () => {
    const slotW = 380;

    // At rest (dragX = 0)
    const activeRest = computePopOutCardParallax(0, slotW, 'active');
    expect(activeRest.cardTranslateX).toBe(0);
    expect(activeRest.cardScale).toBe(1);
    expect(activeRest.foregroundTranslateX).toBe(0);
    expect(activeRest.foregroundScale).toBe(1);
    expect(activeRest.foregroundTranslateY).toBe(0);
    expect(activeRest.contentOpacity).toBe(1);

    // Mid-drag left (dragX = -190 => 50% of slot)
    const activeMid = computePopOutCardParallax(-190, slotW, 'active');
    expect(activeMid.cardTranslateX).toBe(-190); // 1.0x drag
    expect(activeMid.cardScale).toBeCloseTo(0.975); // halfway 1.0 -> 0.95
    expect(activeMid.foregroundTranslateX).toBeCloseTo(-190 * 1.28); // 1.28x drag
    expect(activeMid.foregroundScale).toBeCloseTo(0.96); // halfway 1.0 -> 0.92
    expect(activeMid.foregroundTranslateY).toBeCloseTo(5); // halfway 0 -> 10

    const nextMid = computePopOutCardParallax(-190, slotW, 'next');
    expect(nextMid.cardTranslateX).toBe(190); // entering from right
    expect(nextMid.foregroundTranslateX).toBeCloseTo(190 * 1.28);
    expect(nextMid.foregroundTranslateY).toBeCloseTo(5);

    // Full commit (dragX = -slotW): incoming next slide lands cleanly at 0 with zero overshoot
    const nextLanded = computePopOutCardParallax(-slotW, slotW, 'next');
    expect(nextLanded.cardTranslateX).toBe(0);
    expect(nextLanded.cardScale).toBeCloseTo(1);
    expect(nextLanded.foregroundTranslateX).toBe(0);
    expect(nextLanded.foregroundScale).toBeCloseTo(1);
    expect(nextLanded.foregroundTranslateY).toBe(0);
    expect(nextLanded.contentOpacity).toBe(1);
  });

  it('computes 1.28x 3D foreground depth parallax during right drag (Previous slide from left)', () => {
    const slotW = 380;

    // Mid-drag right (dragX = +190)
    const activeMid = computePopOutCardParallax(190, slotW, 'active');
    expect(activeMid.cardTranslateX).toBe(190);
    expect(activeMid.foregroundTranslateX).toBeCloseTo(190 * 1.28);

    const prevMid = computePopOutCardParallax(190, slotW, 'prev');
    expect(prevMid.cardTranslateX).toBe(-190); // entering from left
    expect(prevMid.foregroundTranslateX).toBeCloseTo(-190 * 1.28);

    // Full commit (dragX = +slotW): incoming previous slide lands cleanly at 0
    const prevLanded = computePopOutCardParallax(slotW, slotW, 'prev');
    expect(prevLanded.cardTranslateX).toBe(0);
    expect(prevLanded.cardScale).toBeCloseTo(1);
    expect(prevLanded.foregroundTranslateX).toBe(0);
    expect(prevLanded.foregroundScale).toBeCloseTo(1);
    expect(prevLanded.foregroundTranslateY).toBe(0);
    expect(prevLanded.contentOpacity).toBe(1);
  });
});

describe('Fan (Playing-Cards) Hero Banner Math', () => {
  it('enforces exact Fan layout & gesture specification constants', () => {
    expect(FAN_BANNER_HEIGHT).toBe(250);
    expect(FAN_BANNER_RADIUS).toBe(22);
    expect(FAN_CARD_HEIGHT).toBe(202);
    expect(FAN_PIVOT_MULTIPLIER).toBe(1.2);
    expect(FAN_ROTATION_DEG_PER_CARD).toBe(17);
    expect(FAN_DRAG_WIDTH_RATIO).toBe(0.75);
    expect(FAN_SNAP_THRESHOLD_CARDS).toBe(0.15);
    expect(FAN_SNAP_DURATION_MS).toBe(190);
  });

  it('wraps signed distance into [-n/2, n/2] cleanly for infinite looping and small lists', () => {
    // 5 cards at pos = 0 -> [-2, -1, 0, +1, +2]
    expect(computeFanWrappedDistance(0, 0, 5)).toBe(0);
    expect(computeFanWrappedDistance(1, 0, 5)).toBe(1);
    expect(computeFanWrappedDistance(2, 0, 5)).toBe(2);
    expect(computeFanWrappedDistance(3, 0, 5)).toBe(-2);
    expect(computeFanWrappedDistance(4, 0, 5)).toBe(-1);

    // Works seamlessly across negative and large float positions
    expect(computeFanWrappedDistance(0, 5, 5)).toBe(0);
    expect(computeFanWrappedDistance(4, -1, 5)).toBe(0);

    // Small lists (0, 1, 2) never produce NaN
    expect(computeFanWrappedDistance(0, 0, 0)).toBe(0);
    expect(computeFanWrappedDistance(0, 3.5, 1)).toBe(0);
    expect(computeFanWrappedDistance(0, 0, 2)).toBe(0);
    expect(computeFanWrappedDistance(1, 0, 2)).toBe(1);
    expect(computeFanWrappedDistance(1, 0.5, 2)).toBeCloseTo(0.5);
  });

  it('computes 17deg/card rotation, 1.2x pivotY, and front-on-top zIndex stacking', () => {
    const front = computeFanCardTransform(0, 0, 5, 212);
    expect(front.angleDeg).toBe(0);
    expect(front.pivotY).toBeCloseTo(212 * 1.2);
    expect(front.zIndex).toBe(100);
    expect(front.isFront).toBe(true);

    const right1 = computeFanCardTransform(1, 0, 5, 212);
    expect(right1.angleDeg).toBe(17);
    expect(right1.zIndex).toBe(90);
    expect(right1.zIndex).toBeLessThan(front.zIndex);
    expect(right1.isFront).toBe(false);

    const left1 = computeFanCardTransform(4, 0, 5, 212);
    expect(left1.angleDeg).toBe(-17);
    expect(left1.zIndex).toBe(90);

    const right2 = computeFanCardTransform(2, 0, 5, 212);
    expect(right2.angleDeg).toBe(34);
    expect(right2.zIndex).toBe(80);
  });

  it('maps 75% banner drag width to exactly 1.0 card in natural 1:1 finger direction', () => {
    const bannerWidth = 400; // 75% = 300px
    // Dragging Left (translationX = -300) -> +1.0 card (Next)
    expect(computeFanDragPosition(0, -300, bannerWidth)).toBeCloseTo(1.0);
    // Dragging Right (translationX = +300) -> -1.0 card (Previous)
    expect(computeFanDragPosition(0, 300, bannerWidth)).toBeCloseTo(-1.0);
    // Half drag left
    expect(computeFanDragPosition(2, -150, bannerWidth)).toBeCloseTo(2.5);
  });

  it('snaps to next/prev when moved > 0.15 cards and snaps back otherwise', () => {
    expect(computeFanSnapTarget(0, 0.14)).toBe(0);
    expect(computeFanSnapTarget(0, -0.15)).toBe(0);
    expect(computeFanSnapTarget(0, 0.16)).toBe(1);
    expect(computeFanSnapTarget(0, -0.16)).toBe(-1);
    expect(computeFanSnapTarget(3, 3.4)).toBe(4);
    expect(computeFanSnapTarget(3, 2.7)).toBe(2);
    expect(computeFanSnapTarget(0, 1.3)).toBe(1);
  });

  it('formats movie durations cleanly in Uzbek', () => {
    expect(formatFanDuration(148)).toBe('2s 28d');
    expect(formatFanDuration(120)).toBe('2 soat');
    expect(formatFanDuration(45)).toBe('45 daq');
    expect(formatFanDuration(undefined)).toBe('2s 10d');
  });
});

describe('Smart Hybrid Liquid Glass Platform Support', () => {
  it('clamps blur intensity strictly into GPU-friendly 18-24 range', () => {
    expect(HYBRID_GLASS_MIN_INTENSITY).toBe(18);
    expect(HYBRID_GLASS_MAX_INTENSITY).toBe(24);
    expect(HYBRID_GLASS_FALLBACK_BG).toBe('rgba(107, 31, 46, 0.92)');
    expect(HYBRID_GLASS_HEADER_SCROLL_THRESHOLD).toBe(24);

    expect(clampHybridGlassIntensity(10)).toBe(18);
    expect(clampHybridGlassIntensity(20)).toBe(20);
    expect(clampHybridGlassIntensity(22)).toBe(22);
    expect(clampHybridGlassIntensity(60)).toBe(24);
    expect(clampHybridGlassIntensity(Number.NaN)).toBe(20);
  });

  it('enables native blur only on iOS 15+ (all zones) and Android 12+ (dock & header only, not card badges)', () => {
    expect(HYBRID_GLASS_BADGE_FALLBACK_BG).toBe('rgba(84, 22, 34, 0.88)');
    expect(HYBRID_GLASS_BADGE_BORDER_COLOR).toBe('rgba(133, 206, 209, 0.42)');

    // iOS 15+
    expect(supportsNativeHybridGlass('ios', '18.1', 'dock')).toBe(true);
    expect(supportsNativeHybridGlass('ios', '18.1', 'header')).toBe(true);
    expect(supportsNativeHybridGlass('ios', '18.1', 'badge')).toBe(true);
    expect(supportsNativeHybridGlass('ios', '15.0', 'dock')).toBe(true);
    expect(supportsNativeHybridGlass('ios', '14.8', 'dock')).toBe(false);

    // Android 12+ (API 31+): native blur strictly for dock & header; badges use solid obsidian pill
    expect(supportsNativeHybridGlass('android', 35, 'dock')).toBe(true);
    expect(supportsNativeHybridGlass('android', 35, 'header')).toBe(true);
    expect(supportsNativeHybridGlass('android', 35, 'badge')).toBe(false);
    expect(supportsNativeHybridGlass('android', 31, 'dock')).toBe(true);
    expect(supportsNativeHybridGlass('android', 31, 'badge')).toBe(false);
    expect(supportsNativeHybridGlass('android', 30, 'dock')).toBe(false);
    expect(supportsNativeHybridGlass('android', 28, 'header')).toBe(false);
    expect(supportsNativeHybridGlass('android', undefined, 'dock')).toBe(false);

    // Web / unknown
    expect(supportsNativeHybridGlass('web', '1.0', 'dock')).toBe(false);
  });
});

describe('Accordion Hero Banner Math & Small Viewport Layout', () => {
  it('enforces exact compact Accordion specification constants', () => {
    expect(ACCORDION_BANNER_HEIGHT).toBe(184);
    expect(ACCORDION_CARD_GAP).toBe(6);
    expect(ACCORDION_CARD_RADIUS).toBe(18);
    expect(ACCORDION_MAX_ITEMS).toBe(5);
    expect(ACCORDION_ACTIVE_RATIO).toBe(0.58);
    expect(ACCORDION_DRAG_WIDTH_RATIO).toBe(0.4);
    expect(ACCORDION_SNAP_THRESHOLD_CARDS).toBe(0.15);
    expect(ACCORDION_SNAP_DURATION_MS).toBe(190);
  });

  it('maintains exact total width invariant across all float positions on small phones (320px)', () => {
    // 320px screen with 14px side padding -> 292px banner width
    const bannerW = 292;
    for (const count of [1, 2, 3, 4, 5]) {
      const dims = computeAccordionDimensions(bannerW, count);
      expect(dims.activeWidth).toBeGreaterThan(0);
      expect(dims.narrowWidth).toBeGreaterThan(0);
      if (count > 1) {
        expect(dims.activeWidth).toBeCloseTo(dims.usableWidth * 0.58);
      }

      // At ANY fractional position between 0 and count - 1, sum of card widths + gaps === bannerW
      for (const frac of [0, 0.25, 0.5, 0.75, Math.max(0, count - 1)]) {
        const pos = Math.min(Math.max(0, count - 1), frac);
        let sumW = 0;
        for (let i = 0; i < count; i++) {
          const m = computeAccordionCardMetrics(i, pos, dims.activeWidth, dims.narrowWidth);
          sumW += m.width;
        }
        const totalWithGaps = sumW + Math.max(0, count - 1) * ACCORDION_CARD_GAP;
        expect(totalWithGaps).toBeCloseTo(bannerW, 5);
      }
    }
  });

  it('handles 0 items safely without NaN', () => {
    const dims = computeAccordionDimensions(360, 0);
    expect(dims.activeWidth).toBe(0);
    expect(dims.narrowWidth).toBe(0);
    expect(Number.isNaN(dims.activeWidth)).toBe(false);
  });

  it('fades title and pill opacity cleanly to 0 at distance >= 0.5', () => {
    const dims = computeAccordionDimensions(362, 5);
    expect(computeAccordionCardMetrics(0, 0, dims.activeWidth, dims.narrowWidth).contentOpacity).toBe(1);
    expect(computeAccordionCardMetrics(0, 0.25, dims.activeWidth, dims.narrowWidth).contentOpacity).toBeCloseTo(0.5);
    expect(computeAccordionCardMetrics(0, 0.5, dims.activeWidth, dims.narrowWidth).contentOpacity).toBe(0);
    expect(computeAccordionCardMetrics(1, 0, dims.activeWidth, dims.narrowWidth).contentOpacity).toBe(0);
  });

  it('maps 40% drag width to 1.0 card and clamps strictly at [0, n - 1] (no looping)', () => {
    const bannerW = 360; // 40% = 144px
    // Drag Left (-144px) -> +1.0 card
    expect(computeAccordionDragPosition(0, -144, bannerW, 5)).toBeCloseTo(1);
    // Drag Right (+144px) from index 2 -> 1.0
    expect(computeAccordionDragPosition(2, 144, bannerW, 5)).toBeCloseTo(1);
    // Clamp at 0 (no wrap to 4)
    expect(computeAccordionDragPosition(0, 300, bannerW, 5)).toBe(0);
    // Clamp at 4 (no wrap to 0)
    expect(computeAccordionDragPosition(4, -300, bannerW, 5)).toBe(4);
  });

  it('snaps cleanly on > 0.15 threshold and clamps to bounds', () => {
    expect(computeAccordionSnapTarget(0, 0.14, 5)).toBe(0);
    expect(computeAccordionSnapTarget(0, 0.16, 5)).toBe(1);
    expect(computeAccordionSnapTarget(2, 1.84, 5)).toBe(1);
    expect(computeAccordionSnapTarget(2, 1.86, 5)).toBe(2);
    expect(computeAccordionSnapTarget(4, 4.3, 5)).toBe(4);
    expect(computeAccordionSnapTarget(0, -0.3, 5)).toBe(0);
  });

  it('hit-tests active card and narrow strips accurately for tap interaction', () => {
    const dims = computeAccordionDimensions(362, 5); // active ~202.8, narrow ~33.8, gap 6
    // Tap inside active card 0
    expect(hitTestAccordionCardIndex(100, 0, 5, dims.activeWidth, dims.narrowWidth)).toBe(0);
    // Tap inside strip 1 (~209..243)
    expect(hitTestAccordionCardIndex(225, 0, 5, dims.activeWidth, dims.narrowWidth)).toBe(1);
    // Tap inside last strip 4 (~328..362)
    expect(hitTestAccordionCardIndex(350, 0, 5, dims.activeWidth, dims.narrowWidth)).toBe(4);
  });
});
