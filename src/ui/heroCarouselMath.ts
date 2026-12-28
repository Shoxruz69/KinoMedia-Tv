export interface HeroParallaxTransform {
  incomingTranslateX: number;
  outgoingTranslateX: number;
  outgoingScale: number;
  scrimOpacity: number;
  titleOpacity: number;
  titleTranslateY: number;
}

export interface CinemaWindowParallaxTransform {
  incomingTranslateX: number;
  outgoingTranslateX: number;
  outgoingScale: number;
  incomingImageTranslateX: number;
  incomingImageScale: number;
  outgoingImageTranslateX: number;
  scrimOpacity: number;
  incomingTitleOpacity: number;
  incomingTitleTranslateY: number;
  outgoingTitleOpacity: number;
  outgoingTitleTranslateY: number;
}

export interface PagingState {
  index: number;
  offset: number;
}

/**
 * Computes exact offset for native FlatList horizontal paging
 */
export function computePagingOffset(index: number, width: number): number {
  return Math.max(0, index) * width;
}

/**
 * Calculates settled index from native scroll offset, clamping safely within [0, total - 1]
 */
export function calculateSettledIndex(
  offsetX: number,
  width: number,
  total: number
): number {
  if (width <= 0 || total <= 0) return 0;
  const raw = Math.round(offsetX / width);
  return Math.max(0, Math.min(total - 1, raw));
}

export const VERTICAL_CARD_HEIGHT = 296;
export const VERTICAL_CARD_SPACING = 12;
export const VERTICAL_SNAP_INTERVAL = 308; // 296 + 12
export const VERTICAL_STAGE_HEIGHT = 368;
export const VERTICAL_LOOP_MULTIPLIER = 30;

/**
 * Wraps an index safely within [0, total - 1] using modulo arithmetic for infinite looping
 */
export function wrapCarouselIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

/**
 * Calculates gesture step direction (-1, 0, or 1) based on drag distance and flick velocity
 * - dy < 0 or vy < 0: swipe up (advance forward -> step +1)
 * - dy > 0 or vy > 0: swipe down (advance backward -> step -1)
 * - within thresholds: snap back (step 0)
 */
export function calculateGestureStep(
  dy: number,
  vy: number = 0,
  thresholdDistance: number = 36,
  thresholdVelocity: number = 0.25
): -1 | 0 | 1 {
  if (dy < -thresholdDistance || vy < -thresholdVelocity) {
    return 1;
  }
  if (dy > thresholdDistance || vy > thresholdVelocity) {
    return -1;
  }
  return 0;
}

/**
 * Calculates settled index from vertical scroll offset
 */
export function calculateVerticalSettledIndex(
  offsetY: number,
  snapInterval: number = VERTICAL_SNAP_INTERVAL,
  total: number = 5
): number {
  if (snapInterval <= 0 || total <= 0) return 0;
  const raw = Math.round(offsetY / snapInterval);
  return Math.max(0, Math.min(total - 1, raw));
}

/**
 * Computes scale and opacity for vertical peeking cards based on scroll position
 * Active center card: scale = 1.0, opacity = 1.0
 * Inactive peeking cards: scale = 0.90, opacity = 0.58
 */
export function computeVerticalCardInterpolation(
  scrollY: number,
  index: number,
  snapInterval: number = VERTICAL_SNAP_INTERVAL
): { scale: number; opacity: number } {
  const currentOffset = index * snapInterval;
  const diff = Math.abs(scrollY - currentOffset);
  const progress = Math.min(1, diff / snapInterval);

  return {
    scale: 1 - progress * 0.1, // 1.0 -> 0.90
    opacity: 1 - progress * 0.42, // 1.0 -> 0.58
  };
}

export interface CurtainSliderTransform {
  incomingTranslateX: number;
  outgoingTranslateX: number;
  scrimOpacity: number;
  incomingZIndex: number;
  outgoingZIndex: number;
}

/**
 * Computes exact bulletproof Horizontal Curtain Slider transform:
 * - Forward (dir = 1): incoming from right (width -> 0), outgoing slips left (0 -> -0.32 * width)
 * - Backward (dir = -1): incoming from left (-width -> 0), outgoing slips right (0 -> 0.32 * width)
 * - Outgoing scrim lifts smoothly from 0 -> 0.45
 * - Zero rotateY, zero perspective distortion, zero image/title desync
 */
export function computeCurtainSlider(
  progress: number,
  width: number,
  dir: 1 | -1 = 1
): CurtainSliderTransform {
  const p = Math.max(0, Math.min(1, progress));
  return {
    incomingTranslateX: p === 1 ? 0 : (dir > 0 ? (1 - p) * width : -(1 - p) * width),
    outgoingTranslateX: p === 0 ? 0 : (dir > 0 ? -p * 0.32 * width : p * 0.32 * width),
    scrimOpacity: p * 0.45,
    incomingZIndex: 20,
    outgoingZIndex: 10,
  };
}

/**
 * Computes exact 3D depth-curtain parallax push transform
 */
export function computeHeroParallax(
  progress: number,
  width: number
): HeroParallaxTransform {
  const p = Math.max(0, Math.min(1, progress));

  return {
    incomingTranslateX: (1 - p) * width,
    outgoingTranslateX: p === 0 ? 0 : -p * 0.3 * width,
    outgoingScale: 1 - p * 0.06,
    scrimOpacity: p * 0.45,
    titleOpacity: 1 - p,
    titleTranslateY: p === 0 ? 0 : p * -6,
  };
}

/**
 * Computes clean Cinema Window Parallax (Dual-Layer Filmstrip Glide)
 */
export function computeCinemaWindowParallax(
  progress: number,
  width: number,
  dir: 1 | -1 = 1
): CinemaWindowParallaxTransform {
  const p = Math.max(0, Math.min(1, progress));

  return {
    incomingTranslateX: dir > 0 ? width * (1 - p) : -width * (1 - p),
    outgoingTranslateX: p === 0 ? 0 : (dir > 0 ? -width * 0.28 * p : width * 0.28 * p),
    outgoingScale: 1 - p * 0.05,
    incomingImageTranslateX: p === 1 ? 0 : (dir > 0 ? -1 : 1) * width * 0.14 * (1 - p),
    incomingImageScale: 1 + (1 - p) * 0.03,
    outgoingImageTranslateX: p === 0 ? 0 : (dir > 0 ? 1 : -1) * width * 0.12 * p,
    scrimOpacity: p * 0.45,
    incomingTitleOpacity: 0.35 + p * 0.65,
    incomingTitleTranslateY: (1 - p) * 6,
    outgoingTitleOpacity: 1 - p,
    outgoingTitleTranslateY: p === 0 ? 0 : -p * 6,
  };
}

export interface BookPageFlipTransform {
  currentPageRotateY: number;
  nextPageRotateY: number;
  currentPageScale: number;
  nextPageScale: number;
  currentShadeOpacity: number;
  nextShadeOpacity: number;
  isCurrentLeaf: boolean;
}

/**
 * Computes realistic 3D Book Page-Flip Physics:
 * - perspective 1400 anchored to left spine
 * - forward: current page rotateY 0 -> -108deg, next page scale 0.985 -> 1.0
 * - backward: previous page rotateY -108deg -> 0deg, current page scale 1.0 -> 0.985
 * - dynamic fold shading & paper crease highlights
 */
export function computeBookPageFlip(
  progress: number,
  dir: 1 | -1 = 1
): BookPageFlipTransform {
  const p = Math.max(0, Math.min(1, progress));

  if (dir > 0) {
    return {
      currentPageRotateY: p === 0 ? 0 : -p * 108,
      nextPageRotateY: 0,
      currentPageScale: 1,
      nextPageScale: 0.985 + p * 0.015,
      currentShadeOpacity: p * 0.85,
      nextShadeOpacity: 0.65 * (1 - p),
      isCurrentLeaf: true,
    };
  }

  return {
    currentPageRotateY: 0,
    nextPageRotateY: p === 1 ? 0 : -108 * (1 - p),
    currentPageScale: 1 - p * 0.015,
    nextPageScale: 1,
    currentShadeOpacity: p * 0.55,
    nextShadeOpacity: 0.85 * (1 - p),
    isCurrentLeaf: false,
  };
}

// ============================================================================
// Diagonal IMAX Hero Banner Wipe Geometry & Controls
// ============================================================================

export const DIAGONAL_SLANT_DEG = 14;
export const DIAGONAL_WIPE_DURATION_MS = 620;
export const DIAGONAL_AUTO_ADVANCE_MS = 3000;
export const DIAGONAL_SWIPE_THRESHOLD_PX = 40;
export const DIAGONAL_STAGE_HEIGHT = 306;
export const DIAGONAL_SIDE_MARGIN = 14;
export const DIAGONAL_BORDER_RADIUS = 26;

export interface DiagonalWipeGeometry {
  angleDeg: number;
  maskWidth: number;
  maskHeight: number;
  maxExtent: number;
  maskStartTranslateX: number;
  maskEndTranslateX: number;
  beamStartTranslateX: number;
  beamEndTranslateX: number;
}

/**
 * Computes exact counter-rotated clipping geometry for Diagonal IMAX Wipe
 * with natural 1:1 finger physics:
 * - Forward (direction = 1, swipe Right -> Left / Next +1 / Auto-Advance):
 *   incoming slide & white light beam sweep from RIGHT edge (+maxExtent) -> LEFT edge (-maxExtent)
 * - Backward (direction = -1, swipe Left -> Right / Prev -1):
 *   incoming slide & white light beam sweep from LEFT edge (-maxExtent) -> RIGHT edge (+maxExtent)
 * Guarantees 0% revealed at t=0, 100% revealed at t=1, and zero corner clipping for any viewport width.
 */
export function computeDiagonalWipeGeometry(
  width: number,
  height: number = DIAGONAL_STAGE_HEIGHT,
  direction: 1 | -1 = 1,
  slantDeg: number = DIAGONAL_SLANT_DEG
): DiagonalWipeGeometry {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const absRad = (Math.abs(slantDeg) * Math.PI) / 180;
  const cosA = Math.cos(absRad);
  const sinA = Math.sin(absRad);

  const maxExtent = (safeW / 2) * cosA + (safeH / 2) * sinA + 8;
  const maxYExtent = (safeW / 2) * sinA + (safeH / 2) * cosA + 8;

  const maskWidth = Math.ceil(maxExtent * 2 + 64);
  const maskHeight = Math.ceil(maxYExtent * 2 + 64);
  const halfMaskW = maskWidth / 2;

  if (direction === 1) {
    // Swipe Right -> Left (Next +1): reveal sweeps from RIGHT (+maxExtent) -> LEFT (-maxExtent)
    // Active clipping edge is the mask's LEFT edge: (u - halfMaskW) === beamTranslateX
    return {
      angleDeg: Math.abs(slantDeg),
      maskWidth,
      maskHeight,
      maxExtent,
      maskStartTranslateX: halfMaskW + maxExtent,
      maskEndTranslateX: halfMaskW - maxExtent,
      beamStartTranslateX: maxExtent,
      beamEndTranslateX: -maxExtent,
    };
  }

  // Swipe Left -> Right (Prev -1): reveal sweeps from LEFT (-maxExtent) -> RIGHT (+maxExtent)
  // Active clipping edge is the mask's RIGHT edge: (u + halfMaskW) === beamTranslateX
  return {
    angleDeg: -Math.abs(slantDeg),
    maskWidth,
    maskHeight,
    maxExtent,
    maskStartTranslateX: -halfMaskW - maxExtent,
    maskEndTranslateX: -halfMaskW + maxExtent,
    beamStartTranslateX: -maxExtent,
    beamEndTranslateX: maxExtent,
  };
}

/**
 * Computes soft translucent white diagonal light beam opacity along raw progress [0, 1]
 */
export function computeDiagonalBeamOpacity(rawProgress: number): number {
  const p = Math.max(0, Math.min(1, rawProgress));
  return Math.sin(p * Math.PI) * 0.9;
}

/**
 * Evaluates horizontal touch/mouse drag step:
 * - Swiping Right -> Left (dx <= -40px or fast negative velocity) -> +1 (Next slide)
 * - Swiping Left -> Right (dx >= 40px or fast positive velocity) -> -1 (Previous slide)
 * - Small movements -> 0 (no slide change)
 */
export function calculateHorizontalSwipeStep(
  dx: number,
  vx: number = 0,
  thresholdPx: number = DIAGONAL_SWIPE_THRESHOLD_PX,
  thresholdVelocity: number = 0.3
): -1 | 0 | 1 {
  if (dx <= -thresholdPx) {
    return 1;
  }
  if (dx >= thresholdPx) {
    return -1;
  }
  if (vx < -thresholdVelocity) {
    return 1;
  }
  if (vx > thresholdVelocity) {
    return -1;
  }
  return 0;
}

// ============================================================================
// Winner #04 — 3D Pop-Out Hero Card Constants & Natural 1:1 Swipe Physics
// ============================================================================

export const POPOUT_SIDE_MARGIN = 14;
export const POPOUT_TOP_HEADROOM = 34;
export const POPOUT_BORDER_RADIUS = 26;
export const POPOUT_CUTOUT_OVERFLOW_PX = 34;
export const POPOUT_FALLBACK_OVERFLOW_PX = 20;
export const POPOUT_SWIPE_THRESHOLD_PX = 42;
export const POPOUT_SWIPE_VELOCITY_THRESHOLD = 0.35; // px/ms (equivalent to 350 px/s in RNGH)
export const POPOUT_AUTO_ADVANCE_MS = 4000;
export const POPOUT_FOREGROUND_PARALLAX = 1.28;

export interface PopOutCardParallaxTransform {
  cardTranslateX: number;
  cardScale: number;
  cardOpacity: number;
  foregroundTranslateX: number;
  foregroundScale: number;
  foregroundTranslateY: number;
  contentOpacity: number;
}

/**
 * Evaluates natural 1:1 horizontal swipe step for PopOutHeroBanner:
 * - Swipe Right -> Left (dx <= -42px or fling vx < -0.35 px/ms) -> +1 (Next slide)
 * - Swipe Left -> Right (dx >= +42px or fling vx > +0.35 px/ms) -> -1 (Previous slide)
 * - Below thresholds -> 0 (snap back to active slide)
 */
export function calculatePopOutSwipeStep(
  dx: number,
  vxPxPerMs: number = 0,
  thresholdPx: number = POPOUT_SWIPE_THRESHOLD_PX,
  thresholdVelocity: number = POPOUT_SWIPE_VELOCITY_THRESHOLD
): -1 | 0 | 1 {
  if (dx <= -thresholdPx) {
    return 1;
  }
  if (dx >= thresholdPx) {
    return -1;
  }
  if (vxPxPerMs < -thresholdVelocity) {
    return 1;
  }
  if (vxPxPerMs > thresholdVelocity) {
    return -1;
  }
  return 0;
}

/**
 * Computes exact 3D depth parallax transforms for the 3-layer Pop-Out Hero Card:
 * - Layer 1 (Pedestal Frame): translates at 1.0x with subtle scale (1.0 -> 0.95)
 * - Layer 2 (3D Pop-Out Foreground): translates at 1.28x with depth scale (1.0 -> 0.92) & translateY (0 -> 10)
 * - Layer 3 (Decoupled Title & Meta): clean cross-fade (no overlapping/split text)
 * Incoming slides converge cleanly to exact (0, scale=1, translateY=0) at full commit with zero overshoot.
 */
export function computePopOutCardParallax(
  dragX: number,
  slotWidth: number,
  role: 'active' | 'next' | 'prev'
): PopOutCardParallaxTransform {
  const safeSlot = Math.max(1, slotWidth);

  if (role === 'active') {
    const progress = Math.min(1, Math.abs(dragX) / safeSlot);
    const contentProgress = Math.min(1, Math.abs(dragX) / (safeSlot * 0.52));
    return {
      cardTranslateX: dragX,
      cardScale: 1 - progress * 0.05, // 1.0 -> 0.95
      cardOpacity: 1 - progress * 0.25,
      foregroundTranslateX: dragX * POPOUT_FOREGROUND_PARALLAX, // 1.28x faster than frame
      foregroundScale: 1 - progress * 0.08, // 1.0 -> 0.92
      foregroundTranslateY: progress * 10, // 0 -> 10
      contentOpacity: 1 - contentProgress,
    };
  }

  if (role === 'next') {
    // Revealed when user swipes Right -> Left (dragX < 0)
    const revealed = Math.max(0, Math.min(1, -dragX / safeSlot));
    const remaining = safeSlot + dragX; // +slotWidth at dragX=0 -> 0 at dragX=-slotWidth
    const contentOpacity =
      revealed <= 0.42 ? 0 : Math.min(1, (revealed - 0.42) / 0.53);
    return {
      cardTranslateX: remaining,
      cardScale: 0.95 + revealed * 0.05, // 0.95 -> 1.0
      cardOpacity: revealed <= 0.001 ? 0 : 0.75 + revealed * 0.25,
      foregroundTranslateX: remaining * POPOUT_FOREGROUND_PARALLAX,
      foregroundScale: 0.92 + revealed * 0.08, // 0.92 -> 1.0
      foregroundTranslateY: (1 - revealed) * 10, // 10 -> 0
      contentOpacity,
    };
  }

  // role === 'prev': Revealed when user swipes Left -> Right (dragX > 0)
  const revealed = Math.max(0, Math.min(1, dragX / safeSlot));
  const remaining = -safeSlot + dragX; // -slotWidth at dragX=0 -> 0 at dragX=+slotWidth
  const contentOpacity =
    revealed <= 0.42 ? 0 : Math.min(1, (revealed - 0.42) / 0.53);
  return {
    cardTranslateX: remaining,
    cardScale: 0.95 + revealed * 0.05,
    cardOpacity: revealed <= 0.001 ? 0 : 0.75 + revealed * 0.25,
    foregroundTranslateX: remaining * POPOUT_FOREGROUND_PARALLAX,
    foregroundScale: 0.92 + revealed * 0.08,
    foregroundTranslateY: (1 - revealed) * 10,
    contentOpacity,
  };
}

// ============================================================================
// Fan (Playing-Cards) Hero Banner Math & Constants
// ============================================================================

export const FAN_BANNER_HEIGHT = 250;
export const FAN_BANNER_RADIUS = 22;
export const FAN_SIDE_MARGIN = 14;
export const FAN_CARD_TOP = 22;
export const FAN_CARD_BOTTOM = 26;
export const FAN_CARD_HEIGHT = FAN_BANNER_HEIGHT - FAN_CARD_TOP - FAN_CARD_BOTTOM; // 202
export const FAN_PIVOT_MULTIPLIER = 1.2; // 0.5H -> 1.7H (170% below card top)
export const FAN_ROTATION_DEG_PER_CARD = 17;
export const FAN_DRAG_WIDTH_RATIO = 0.75; // dragging 75% of banner width moves 1.0 card
export const FAN_SNAP_THRESHOLD_CARDS = 0.15;
export const FAN_SNAP_DURATION_MS = 190;

export interface FanCardTransform {
  wrappedDistance: number;
  angleDeg: number;
  pivotY: number;
  zIndex: number;
  elevation: number;
  opacity: number;
  isFront: boolean;
}

/**
 * Computes signed wrapped distance `d` in `[-count/2, count/2]` for infinite looping Fan cards.
 * Safely handles small lists (0, 1, 2) without NaN.
 */
export function computeFanWrappedDistance(
  cardIndex: number,
  pos: number,
  count: number
): number {
  if (count <= 1 || !Number.isFinite(pos)) return 0;
  const half = count / 2;
  let d = (((cardIndex - pos) % count) + count) % count;
  if (d > half) {
    d -= count;
  }
  return d === 0 ? 0 : d;
}

/**
 * Computes Fan card rotation, cross-platform pivotY, zIndex/elevation stacking, and visibility.
 */
export function computeFanCardTransform(
  cardIndex: number,
  pos: number,
  count: number,
  cardHeight: number = FAN_CARD_HEIGHT
): FanCardTransform {
  const d = computeFanWrappedDistance(cardIndex, pos, count);
  const absD = Math.abs(d);
  const angleDeg = d * FAN_ROTATION_DEG_PER_CARD;
  const pivotY = cardHeight * FAN_PIVOT_MULTIPLIER;
  const zIndex = 100 - Math.round(absD * 10);
  const elevation = Math.max(0, 20 - Math.round(absD * 6));

  let opacity = 1;
  if (absD > 2.6) {
    opacity = 0;
  } else if (absD > 2.15) {
    opacity = Math.max(0, 1 - (absD - 2.15) / 0.45) * 0.76;
  } else {
    opacity = Math.max(0.76, 1 - absD * 0.11);
  }

  return {
    wrappedDistance: d,
    angleDeg: angleDeg === 0 ? 0 : angleDeg,
    pivotY,
    zIndex,
    elevation,
    opacity,
    isFront: absD < 0.35,
  };
}

/**
 * Computes natural 1:1 finger drag position for Fan carousel:
 * - Dragging Left (translationX < 0) advances toward Next card (+1)
 * - Dragging Right (translationX > 0) moves toward Previous card (-1)
 * - Dragging by 75% of bannerWidth moves exactly 1.0 card
 */
export function computeFanDragPosition(
  startPos: number,
  translationX: number,
  bannerWidth: number
): number {
  const dragUnit = Math.max(1, bannerWidth * FAN_DRAG_WIDTH_RATIO);
  return startPos - translationX / dragUnit;
}

/**
 * Computes snap target index on release:
 * - Moved > 0.15 of a card in either direction -> commit to next/previous card
 * - Otherwise -> snap back cleanly to start card
 */
export function computeFanSnapTarget(
  startPos: number,
  currentPos: number,
  thresholdCards: number = FAN_SNAP_THRESHOLD_CARDS
): number {
  const base = Math.round(startPos);
  const delta = currentPos - base;
  if (Math.abs(delta) <= thresholdCards) {
    return base;
  }
  if (Math.abs(delta) < 1) {
    return delta > 0 ? base + 1 : base - 1;
  }
  return Math.round(currentPos);
}

/**
 * Formats movie runtime minutes into compact Uzbek badge string (e.g., 148 -> "2s 28d", 45 -> "45 daq").
 */
export function formatFanDuration(runtimeMinutes?: number): string {
  if (!runtimeMinutes || runtimeMinutes <= 0 || !Number.isFinite(runtimeMinutes)) {
    return '2s 10d';
  }
  const total = Math.round(runtimeMinutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours === 0) return `${mins} daq`;
  if (mins === 0) return `${hours} soat`;
  return `${hours}s ${mins}d`;
}

// ============================================================================
// Accordion Hero Banner Math & Constants (60 FPS, Clamped 0..n-1, Zero Bounce)
// ============================================================================

export const ACCORDION_BANNER_HEIGHT = 184;
export const ACCORDION_CARD_GAP = 6;
export const ACCORDION_CARD_RADIUS = 18;
export const ACCORDION_MAX_ITEMS = 5;
export const ACCORDION_ACTIVE_RATIO = 0.58;
export const ACCORDION_DRAG_WIDTH_RATIO = 0.4; // dragging 40% of banner width moves 1.0 card
export const ACCORDION_SNAP_THRESHOLD_CARDS = 0.15;
export const ACCORDION_SNAP_DURATION_MS = 190;

export interface AccordionDimensions {
  activeWidth: number;
  narrowWidth: number;
  usableWidth: number;
}

/**
 * Computes exact activeWidth (~60%) and equal narrowWidth for 1..5 items after subtracting 6px gaps.
 * Guarantees activeWidth + (count - 1) * narrowWidth === usableWidth with zero NaN for any count.
 */
export function computeAccordionDimensions(
  bannerWidth: number,
  count: number,
  gap: number = ACCORDION_CARD_GAP,
  activeRatio: number = ACCORDION_ACTIVE_RATIO
): AccordionDimensions {
  const safeCount = Math.max(0, Math.floor(count));
  const safeBannerW = Math.max(1, Number.isFinite(bannerWidth) ? bannerWidth : 1);
  if (safeCount <= 0) {
    return { activeWidth: 0, narrowWidth: 0, usableWidth: 0 };
  }
  const totalGaps = Math.max(0, safeCount - 1) * gap;
  const usableWidth = Math.max(safeCount, safeBannerW - totalGaps);
  if (safeCount === 1) {
    return { activeWidth: usableWidth, narrowWidth: usableWidth, usableWidth };
  }
  const activeWidth = usableWidth * activeRatio;
  const narrowWidth = (usableWidth - activeWidth) / (safeCount - 1);
  return { activeWidth, narrowWidth, usableWidth };
}

/**
 * Computes smoothly interpolated card width and text/pill opacity for card `i` at float `position`.
 * - t = Math.max(0, 1 - Math.abs(i - position))
 * - width = narrowWidth + (activeWidth - narrowWidth) * t
 * - contentOpacity = Math.max(0, 1 - Math.abs(i - position) * 2)
 */
export function computeAccordionCardMetrics(
  cardIndex: number,
  position: number,
  activeWidth: number,
  narrowWidth: number
): { width: number; contentOpacity: number; t: number; isActiveBorder: boolean } {
  const dist = Math.abs(cardIndex - position);
  const t = Math.max(0, 1 - dist);
  const width = narrowWidth + (activeWidth - narrowWidth) * t;
  const contentOpacity = Math.max(0, 1 - dist * 2);
  return {
    width,
    contentOpacity,
    t,
    isActiveBorder: dist < 0.35,
  };
}

/**
 * Computes clamped Accordion drag position (NO looping, strictly clamped to [0, count - 1]).
 * Dragging Left (translationX < 0) advances (+1); Dragging Right (translationX > 0) moves (-1).
 * Dragging 40% of bannerWidth moves exactly 1.0 card.
 */
export function computeAccordionDragPosition(
  startPos: number,
  translationX: number,
  bannerWidth: number,
  count: number
): number {
  if (count <= 1) return 0;
  const dragUnit = Math.max(1, bannerWidth * ACCORDION_DRAG_WIDTH_RATIO);
  const raw = startPos - translationX / dragUnit;
  return Math.max(0, Math.min(count - 1, raw));
}

/**
 * Computes clamped Accordion snap target on release:
 * - Moved > 0.15 of a card -> snap to next/previous card (clamped to [0, count - 1])
 * - Otherwise -> snap back cleanly to start card
 */
export function computeAccordionSnapTarget(
  startPos: number,
  currentPos: number,
  count: number,
  thresholdCards: number = ACCORDION_SNAP_THRESHOLD_CARDS
): number {
  if (count <= 1) return 0;
  const maxIdx = count - 1;
  const base = Math.max(0, Math.min(maxIdx, Math.round(startPos)));
  const delta = currentPos - base;
  let target = base;
  if (Math.abs(delta) > thresholdCards) {
    if (Math.abs(delta) < 1) {
      target = delta > 0 ? base + 1 : base - 1;
    } else {
      target = Math.round(currentPos);
    }
  }
  return Math.max(0, Math.min(maxIdx, target));
}

/**
 * Hit-tests horizontal tap coordinate `tapX` inside the Accordion banner to identify
 * which card index (0..count-1) was tapped at the current float `position`.
 */
export function hitTestAccordionCardIndex(
  tapX: number,
  position: number,
  count: number,
  activeWidth: number,
  narrowWidth: number,
  gap: number = ACCORDION_CARD_GAP
): number {
  if (count <= 1) return 0;
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const dist = Math.abs(i - position);
    const t = Math.max(0, 1 - dist);
    const w = narrowWidth + (activeWidth - narrowWidth) * t;
    if (tapX <= cursor + w + gap / 2 || i === count - 1) {
      return i;
    }
    cursor += w + gap;
  }
  return count - 1;
}
