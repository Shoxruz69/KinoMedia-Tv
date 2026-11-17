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

export const VERTICAL_CARD_HEIGHT = 298;
export const VERTICAL_CARD_SPACING = 10;
export const VERTICAL_SNAP_INTERVAL = 308; // 298 + 10
export const VERTICAL_STAGE_HEIGHT = 368;
export const VERTICAL_LOOP_MULTIPLIER = 40;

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
