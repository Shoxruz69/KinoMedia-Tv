export interface HeroParallaxTransform {
  incomingTranslateX: number;
  outgoingTranslateX: number;
  outgoingScale: number;
  scrimOpacity: number;
  titleOpacity: number;
  titleTranslateY: number;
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
