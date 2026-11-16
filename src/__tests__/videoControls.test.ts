import { formatPlayerTime, calculateScrubTime } from '../ui/videoPlayerMath';

describe('VideoPlayerMath helpers', () => {
  describe('formatPlayerTime', () => {
    it('formats zero and negative values to 00:00', () => {
      expect(formatPlayerTime(0)).toBe('00:00');
      expect(formatPlayerTime(-5)).toBe('00:00');
      expect(formatPlayerTime(NaN)).toBe('00:00');
    });

    it('formats minutes and seconds accurately (MM:SS)', () => {
      expect(formatPlayerTime(65)).toBe('01:05');
      expect(formatPlayerTime(1134)).toBe('18:54');
      expect(formatPlayerTime(1571)).toBe('26:11');
    });

    it('formats hours accurately (H:MM:SS)', () => {
      expect(formatPlayerTime(3600)).toBe('1:00:00');
      expect(formatPlayerTime(4356)).toBe('1:12:36');
      expect(formatPlayerTime(7325)).toBe('2:02:05');
    });
  });

  describe('calculateScrubTime', () => {
    it('computes accurate target seconds from touch coordinate', () => {
      expect(calculateScrubTime(50, 100, 1000)).toBe(500);
      expect(calculateScrubTime(0, 100, 1000)).toBe(0);
      expect(calculateScrubTime(100, 100, 1000)).toBe(1000);
    });

    it('clamps touchX within bounds', () => {
      expect(calculateScrubTime(-20, 100, 1000)).toBe(0);
      expect(calculateScrubTime(150, 100, 1000)).toBe(1000);
    });

    it('returns 0 for invalid width or duration', () => {
      expect(calculateScrubTime(50, 0, 1000)).toBe(0);
      expect(calculateScrubTime(50, 100, 0)).toBe(0);
    });
  });
});
