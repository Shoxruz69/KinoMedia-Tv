/**
 * Pure math and formatting helpers for Video Player & Controls Bar
 */

export function formatPlayerTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const totalSecs = Math.floor(seconds);
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function calculateScrubTime(
  touchX: number,
  trackWidth: number,
  duration: number
): number {
  if (trackWidth <= 0 || duration <= 0) return 0;
  const clampedX = Math.max(0, Math.min(trackWidth, touchX));
  return (clampedX / trackWidth) * duration;
}
