import { LyricLine } from '../types';

/**
 * Formats seconds into mm:ss or mm:ss.xx
 */
export function formatDuration(seconds: number, includeFraction = false): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const base = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  if (includeFraction) {
    const fraction = Math.floor((seconds % 1) * 100);
    return `${base}.${fraction.toString().padStart(2, '0')}`;
  }
  return base;
}

/**
 * Parses timestamp string like [01:23.45] or [01:23] into seconds
 */
export function parseTimestamp(tag: string): number | null {
  const match = tag.match(/\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/);
  if (!match) return null;
  const mins = parseInt(match[1], 10);
  const secs = parseInt(match[2], 10);
  const msPart = match[3] ? parseFloat(`0.${match[3]}`) : 0;
  return mins * 60 + secs + msPart;
}

/**
 * Parses LRC formatted string into LyricLine array
 */
export function parseLRC(lrcText: string): { lines: LyricLine[]; metadata: Record<string, string> } {
  if (!lrcText) return { lines: [], metadata: {} };

  const lines = lrcText.split(/\r?\n/);
  const parsedLines: LyricLine[] = [];
  const metadata: Record<string, string> = {};

  const metaRegex = /^\[([a-zA-Z]+):(.*)\]$/;
  const timeRegex = /\[(\d{1,3}:\d{2}(?:\.\d{1,3})?)\]/g;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const metaMatch = line.match(metaRegex);
    if (metaMatch) {
      metadata[metaMatch[1].toLowerCase()] = metaMatch[2].trim();
      continue;
    }

    const matches = Array.from(line.matchAll(timeRegex));
    if (matches.length > 0) {
      // Content after all timestamp brackets
      const text = line.replace(timeRegex, '').trim();
      for (const m of matches) {
        const timeSec = parseTimestamp(m[0]);
        if (timeSec !== null) {
          parsedLines.push({
            id: `line_${parsedLines.length}_${Math.random().toString(36).substring(2, 7)}`,
            time: Math.round(timeSec * 100) / 100,
            text,
          });
        }
      }
    } else {
      // Unsynced line
      parsedLines.push({
        id: `line_unsynced_${parsedLines.length}`,
        time: -1,
        text: line,
      });
    }
  }

  // Sort synchronized lines chronologically
  const synced = parsedLines.filter(l => l.time >= 0).sort((a, b) => a.time - b.time);
  const unsynced = parsedLines.filter(l => l.time < 0);

  return {
    lines: synced.length > 0 ? synced : unsynced,
    metadata,
  };
}

/**
 * Serializes lyric lines to standard .lrc file format
 */
export function formatLRC(lines: LyricLine[], metadata?: Record<string, string>): string {
  const result: string[] = [];
  if (metadata) {
    for (const [k, v] of Object.entries(metadata)) {
      if (v) result.push(`[${k}:${v}]`);
    }
  }

  for (const l of lines) {
    if (l.time >= 0) {
      result.push(`[${formatDuration(l.time, true)}] ${l.text}`);
    } else {
      result.push(l.text);
    }
  }

  return result.join('\n');
}

/**
 * Finds index of active lyric line based on current playback time in seconds
 */
export function findActiveLyricIndex(lines: LyricLine[], currentTime: number): number {
  if (!lines || lines.length === 0 || currentTime < 0) return -1;
  const synced = lines.filter(l => l.time >= 0);
  if (synced.length === 0) return -1;

  let activeIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.time >= 0 && line.time <= currentTime + 0.15) {
      activeIndex = i;
    } else if (line.time > currentTime + 0.15) {
      break;
    }
  }
  return activeIndex;
}

/**
 * Shifts all lyric timestamps by an offset in seconds
 */
export function shiftLyricTimestamps(lines: LyricLine[], offsetSeconds: number): LyricLine[] {
  return lines.map(line => {
    if (line.time < 0) return line;
    const newTime = Math.max(0, Math.round((line.time + offsetSeconds) * 100) / 100);
    return { ...line, time: newTime };
  });
}
