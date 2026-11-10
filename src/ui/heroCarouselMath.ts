export interface HeroParallaxTransform {
  incomingTranslateX: number;
  outgoingTranslateX: number;
  scrimOpacity: number;
  titleOpacity: number;
  titleTranslateY: number;
}

/**
 * Computes exact parallax push transform as specified in Section 6:
 * - incoming translateX = (1 - p) * W
 * - outgoing translateX = -p * 0.3 * W
 * - scrim opacity = p * 0.45
 * - title crossfade & 6dp translateY
 */
export function computeHeroParallax(
  progress: number,
  width: number
): HeroParallaxTransform {
  const p = Math.max(0, Math.min(1, progress));

  return {
    incomingTranslateX: (1 - p) * width,
    outgoingTranslateX: p === 0 ? 0 : -p * 0.3 * width,
    scrimOpacity: p * 0.45,
    titleOpacity: 1 - p,
    titleTranslateY: p === 0 ? 0 : p * -6,
  };
}
