import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function safeHapticSelection(): void {
  if (Platform.OS === 'web') return;
  Promise.resolve(Haptics.selectionAsync()).catch(() => {});
}

export function safeHapticImpact(
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light
): void {
  if (Platform.OS === 'web') return;
  Promise.resolve(Haptics.impactAsync(style)).catch(() => {});
}

export function safeHapticNotification(
  type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success
): void {
  if (Platform.OS === 'web') return;
  Promise.resolve(Haptics.notificationAsync(type)).catch(() => {});
}

export { ImpactFeedbackStyle, NotificationFeedbackType } from 'expo-haptics';
