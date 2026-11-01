export interface VttCue {
  id?: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

/**
 * Parses time format HH:MM:SS.mmm or MM:SS.mmm into total seconds.
 */
export function parseVttTimestamp(timeStr: string): number {
  const clean = timeStr.trim().replace(',', '.');
  const parts = clean.split(':');

  if (parts.length === 3) {
    const hours = parseFloat(parts[0] || '0');
    const minutes = parseFloat(parts[1] || '0');
    const seconds = parseFloat(parts[2] || '0');
    return hours * 3600 + minutes * 60 + seconds;
  } else if (parts.length === 2) {
    const minutes = parseFloat(parts[0] || '0');
    const seconds = parseFloat(parts[1] || '0');
    return minutes * 60 + seconds;
  }

  return 0;
}

/**
 * Parses raw WebVTT content into an array of structured cues.
 */
export function parseWebVTT(vttContent: string): VttCue[] {
  if (!vttContent || !vttContent.includes('WEBVTT')) {
    return [];
  }

  const lines = vttContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const cues: VttCue[] = [];

  let currentId: string | undefined;
  let currentStartTime: number | null = null;
  let currentEndTime: number | null = null;
  let currentTextLines: string[] = [];

  const timeRegex = /((?:\d{2}:)?\d{2}:\d{2}[\.,]\d{3})\s+-->\s+((?:\d{2}:)?\d{2}:\d{2}[\.,]\d{3})/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();

    if (!line || line.startsWith('NOTE') || line.startsWith('WEBVTT')) {
      if (currentStartTime !== null && currentEndTime !== null && currentTextLines.length > 0) {
        cues.push({
          id: currentId,
          startTime: currentStartTime,
          endTime: currentEndTime,
          text: currentTextLines.join('\n'),
        });
        currentId = undefined;
        currentStartTime = null;
        currentEndTime = null;
        currentTextLines = [];
      }
      continue;
    }

    const timeMatch = line.match(timeRegex);
    if (timeMatch && timeMatch[1] && timeMatch[2]) {
      currentStartTime = parseVttTimestamp(timeMatch[1]);
      currentEndTime = parseVttTimestamp(timeMatch[2]);
      continue;
    }

    if (currentStartTime !== null && currentEndTime !== null) {
      // Strips WebVTT inline formatting tags like <b>, <i>, <c.color>
      const sanitizedText = line.replace(/<[^>]+>/g, '');
      currentTextLines.push(sanitizedText);
    } else if (currentStartTime === null) {
      // Possible cue identifier
      currentId = line;
    }
  }

  // Flush remaining cue
  if (currentStartTime !== null && currentEndTime !== null && currentTextLines.length > 0) {
    cues.push({
      id: currentId,
      startTime: currentStartTime,
      endTime: currentEndTime,
      text: currentTextLines.join('\n'),
    });
  }

  return cues;
}

/**
 * Finds the active cue text for a given playback position in seconds.
 */
export function getActiveCueText(cues: VttCue[], positionSec: number): string | null {
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i]!;
    if (positionSec >= cue.startTime && positionSec <= cue.endTime) {
      return cue.text;
    }
  }
  return null;
}

