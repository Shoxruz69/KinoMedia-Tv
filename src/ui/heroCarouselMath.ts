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

/**
 * Computes exact 3D depth-curtain parallax push transform:
 * - incoming translateX = (1 - p) * W
 * - outgoing translateX = -p * 0.3 * W
 * - outgoing scale = 1 - p * 0.06 (3D depth recession down to 0.94)
 * - scrim opacity = p * 0.45
 * - title crossfade & translateY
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
 * Computes clean Cinema Window Parallax (Dual-Layer Filmstrip Glide):
 * - Zero blue borders or neon glow
 * - Outer card translation with subtle depth recession (scale 1 -> 0.95)
 * - Inner 4K image counter-shift (±14%-18%) creating window depth
 * - Synchronized title glide (translateY 6 -> 0, opacity 0.35 -> 1)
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
