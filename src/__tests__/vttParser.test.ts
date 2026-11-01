import { parseWebVTT, parseVttTimestamp, getActiveCueText } from '../features/player/vttParser';

describe('WebVTT Parser', () => {
  describe('parseVttTimestamp', () => {
    it('parses mm:ss.mmm format', () => {
      expect(parseVttTimestamp('01:30.500')).toBe(90.5);
      expect(parseVttTimestamp('00:05.123')).toBe(5.123);
    });

    it('parses hh:mm:ss.mmm format', () => {
      expect(parseVttTimestamp('01:00:00.000')).toBe(3600);
      expect(parseVttTimestamp('01:15:30.250')).toBe(4530.25);
    });

    it('handles comma decimal separator', () => {
      expect(parseVttTimestamp('00:10,500')).toBe(10.5);
    });

    it('returns 0 for empty or invalid format', () => {
      expect(parseVttTimestamp('')).toBe(0);
      expect(parseVttTimestamp('invalid')).toBe(0);
    });
  });

  describe('parseWebVTT', () => {
    it('returns empty array when input is empty or lacks WEBVTT header', () => {
      expect(parseWebVTT('')).toEqual([]);
      expect(parseWebVTT('Invalid Header')).toEqual([]);
    });

    it('parses standard WebVTT cues correctly', () => {
      const vtt = `WEBVTT

1
00:00:01.000 --> 00:00:04.000
Salom dunyo!

2
00:00:05.500 --> 00:00:08.000
Kadr bilan kino ko'ring.`;

      const cues = parseWebVTT(vtt);
      expect(cues).toHaveLength(2);
      expect(cues[0]).toEqual({
        id: '1',
        startTime: 1,
        endTime: 4,
        text: 'Salom dunyo!',
      });
      expect(cues[1]).toEqual({
        id: '2',
        startTime: 5.5,
        endTime: 8,
        text: "Kadr bilan kino ko'ring.",
      });
    });

    it('strips inline HTML/formatting tags', () => {
      const vtt = `WEBVTT

00:01.000 --> 00:04.000
<b>Kadr</b> <c.yellow>bir zumda</c>!`;

      const cues = parseWebVTT(vtt);
      expect(cues).toHaveLength(1);
      expect(cues[0]?.text).toBe('Kadr bir zumda!');
    });
  });

  describe('getActiveCueText', () => {
    const sampleCues = [
      { startTime: 10, endTime: 15, text: 'Birinchi kadr' },
      { startTime: 20, endTime: 25, text: 'Ikkinchi kadr' },
    ];

    it('finds active cue within interval', () => {
      expect(getActiveCueText(sampleCues, 12)).toBe('Birinchi kadr');
      expect(getActiveCueText(sampleCues, 23.5)).toBe('Ikkinchi kadr');
    });

    it('returns null when outside cue intervals', () => {
      expect(getActiveCueText(sampleCues, 5)).toBeNull();
      expect(getActiveCueText(sampleCues, 17)).toBeNull();
      expect(getActiveCueText(sampleCues, 30)).toBeNull();
    });
  });
});

