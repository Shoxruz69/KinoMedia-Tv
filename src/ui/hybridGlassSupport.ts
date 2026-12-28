/**
 * Pure platform capability helpers for Smart Hybrid Liquid Glass.
 * Keeps blur strictly GPU-safe across iOS 15+, Android 12+ (SDK 31+), and older/low-end devices.
 * On Android, native BlurView is strictly limited to the floating 5-tab dock and scrolled top header;
 * compact card badges use a solid translucent obsidian pill so swiping/tapping stays locked at 60 FPS.
 */

export type HybridGlassZone = 'dock' | 'header' | 'badge';

export const HYBRID_GLASS_MIN_INTENSITY = 18;
export const HYBRID_GLASS_MAX_INTENSITY = 24;
export const HYBRID_GLASS_DEFAULT_INTENSITY = 20;
export const HYBRID_GLASS_FALLBACK_BG = 'rgba(107, 31, 46, 0.92)';
export const HYBRID_GLASS_BORDER_COLOR = 'rgba(133, 206, 209, 0.38)';
export const HYBRID_GLASS_BADGE_FALLBACK_BG = 'rgba(84, 22, 34, 0.88)';
export const HYBRID_GLASS_BADGE_BORDER_COLOR = 'rgba(133, 206, 209, 0.42)';
export const HYBRID_GLASS_HEADER_TINT_BG = 'rgba(230, 220, 203, 0.78)';
export const HYBRID_GLASS_HEADER_FALLBACK_BG = 'rgba(230, 220, 203, 0.94)';
export const HYBRID_GLASS_HEADER_SCROLL_THRESHOLD = 24;

/**
 * Clamps blur intensity into the GPU-friendly 18-24 range.
 */
export function clampHybridGlassIntensity(intensity: number = HYBRID_GLASS_DEFAULT_INTENSITY): number {
  if (!Number.isFinite(intensity)) return HYBRID_GLASS_DEFAULT_INTENSITY;
  return Math.max(HYBRID_GLASS_MIN_INTENSITY, Math.min(HYBRID_GLASS_MAX_INTENSITY, Math.round(intensity)));
}

/**
 * Determines whether native GPU BlurView should be enabled for the given platform, OS version, and zone:
 * - iOS 15+ -> true for all approved zones ('dock', 'header', 'badge')
 * - Android 12+ (API level >= 31) -> true ONLY for 'dock' and 'header'; false for 'badge' (prevents stutter)
 * - Older Android (< 31), older iOS (< 15), or web -> false (uses solid translucent obsidian)
 */
export function supportsNativeHybridGlass(
  os: string,
  version: string | number | undefined,
  zone: HybridGlassZone = 'dock'
): boolean {
  if (os === 'ios') {
    if (version === undefined || version === null || version === '') return true;
    const major = parseInt(String(version).split('.')[0] ?? '', 10);
    return Number.isNaN(major) ? true : major >= 15;
  }

  if (os === 'android') {
    if (zone === 'badge') return false;
    if (version === undefined || version === null || version === '') return false;
    const apiLevel = typeof version === 'number' ? version : parseInt(String(version), 10);
    return !Number.isNaN(apiLevel) && apiLevel >= 31;
  }

  return false;
}
