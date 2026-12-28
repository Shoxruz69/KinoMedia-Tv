/**
 * Pure platform capability helpers for Smart Hybrid Liquid Glass.
 * Keeps blur strictly GPU-safe across iOS 15+, Android 12+ (SDK 31+), and older/low-end devices.
 */

export const HYBRID_GLASS_MIN_INTENSITY = 18;
export const HYBRID_GLASS_MAX_INTENSITY = 24;
export const HYBRID_GLASS_DEFAULT_INTENSITY = 20;
export const HYBRID_GLASS_FALLBACK_BG = 'rgba(17, 24, 34, 0.88)';
export const HYBRID_GLASS_BORDER_COLOR = 'rgba(255, 255, 255, 0.12)';
export const HYBRID_GLASS_HEADER_SCROLL_THRESHOLD = 24;

/**
 * Clamps blur intensity into the GPU-friendly 18-24 range.
 */
export function clampHybridGlassIntensity(intensity: number = HYBRID_GLASS_DEFAULT_INTENSITY): number {
  if (!Number.isFinite(intensity)) return HYBRID_GLASS_DEFAULT_INTENSITY;
  return Math.max(HYBRID_GLASS_MIN_INTENSITY, Math.min(HYBRID_GLASS_MAX_INTENSITY, Math.round(intensity)));
}

/**
 * Determines whether native GPU BlurView should be enabled for the given platform & OS version:
 * - iOS 15+ -> true
 * - Android 12+ (API level >= 31) -> true
 * - Older Android (< 31), older iOS (< 15), or low-end fallback -> false (uses solid translucent obsidian)
 */
export function supportsNativeHybridGlass(
  os: string,
  version: string | number | undefined
): boolean {
  if (os === 'ios') {
    if (version === undefined || version === null || version === '') return true;
    const major = parseInt(String(version).split('.')[0] ?? '', 10);
    return Number.isNaN(major) ? true : major >= 15;
  }

  if (os === 'android') {
    if (version === undefined || version === null || version === '') return false;
    const apiLevel = typeof version === 'number' ? version : parseInt(String(version), 10);
    return !Number.isNaN(apiLevel) && apiLevel >= 31;
  }

  return false;
}
