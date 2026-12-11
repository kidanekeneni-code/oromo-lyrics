import { LyricLine, Song } from '../types';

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
      parsedLines.push({
        id: `line_unsynced_${parsedLines.length}`,
        time: -1,
        text: line,
      });
    }
  }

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

/**
 * Attempts to match an imported LRC file to a song safely using metadata & filename.
 * Returns null if matching is ambiguous or fails so the user can choose manually.
 */
export function matchSongForLrc(
  songs: Song[],
  filename: string,
  metadata: Record<string, string>
): Song | null {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const titleMeta = metadata.ti ? norm(metadata.ti) : '';
  const artistMeta = metadata.ar ? norm(metadata.ar) : '';
  const fileBase = norm(filename.replace(/\.lrc$/i, ''));

  if (!titleMeta && !fileBase) return null;

  // 1. Exact title + artist metadata match
  if (titleMeta && artistMeta) {
    const exactBoth = songs.find(
      s => norm(s.title) === titleMeta && norm(s.artist).includes(artistMeta)
    );
    if (exactBoth) return exactBoth;
  }

  // 2. Exact title metadata match (if unique)
  if (titleMeta) {
    const exactTitleMatches = songs.filter(s => norm(s.title) === titleMeta);
    if (exactTitleMatches.length === 1) return exactTitleMatches[0];
  }

  // 3. Filename match against song title (strict enough to avoid false positives)
  if (fileBase.length >= 3) {
    const fileMatches = songs.filter(s => {
      const sTitle = norm(s.title);
      return sTitle.length >= 3 && (fileBase === sTitle || fileBase.includes(sTitle) || sTitle.includes(fileBase));
    });
    if (fileMatches.length === 1) return fileMatches[0];
  }

  return null;
}

/**
 * Sorts playlist song IDs alphabetically by song title when sortMode is 'alpha'
 */
export function sortPlaylistSongIds(songIds: string[], allSongs: Song[], mode: 'alpha' | 'manual' = 'alpha'): string[] {
  if (mode === 'manual') return songIds;
  const map = new Map(allSongs.map(s => [s.id, s]));
  return [...songIds].sort((a, b) => {
    const sa = map.get(a);
    const sb = map.get(b);
    if (!sa || !sb) return 0;
    return sa.title.localeCompare(sb.title);
  });
}
