/**
 * Safe no-op haptic stubs (KinoMedia Tv enforces ZERO vibration/haptics app-wide).
 * Kept as harmless exports so any caller compiles cleanly on native and web without
 * invoking expo-haptics or React Native Vibration.
 */

export const ImpactFeedbackStyle = {
  Light: 'light',
  Medium: 'medium',
  Heavy: 'heavy',
  Rigid: 'rigid',
  Soft: 'soft',
} as const;

export type ImpactFeedbackStyle =
  (typeof ImpactFeedbackStyle)[keyof typeof ImpactFeedbackStyle];

export const NotificationFeedbackType = {
  Success: 'success',
  Warning: 'warning',
  Error: 'error',
} as const;

export type NotificationFeedbackType =
  (typeof NotificationFeedbackType)[keyof typeof NotificationFeedbackType];

export function safeHapticSelection(): void {
  // Intentional no-op: haptics/vibration disabled app-wide
}

export function safeHapticImpact(_style: ImpactFeedbackStyle = ImpactFeedbackStyle.Light): void {
  // Intentional no-op: haptics/vibration disabled app-wide
}

export function safeHapticNotification(
  _type: NotificationFeedbackType = NotificationFeedbackType.Success
): void {
  // Intentional no-op: haptics/vibration disabled app-wide
}
