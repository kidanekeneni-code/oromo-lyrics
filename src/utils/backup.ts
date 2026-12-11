import { BackupData, Playlist, LyricLine } from '../types';

/**
 * Validates whether an imported object matches BackupData structure
 */
export function validateBackupData(data: unknown): data is BackupData {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;

  if (obj.version !== '2.0') return false;
  if (typeof obj.exportedAt !== 'number') return false;
  if (!obj.personalLyrics || typeof obj.personalLyrics !== 'object') return false;
  if (!Array.isArray(obj.playlists)) return false;
  if (!Array.isArray(obj.favoriteIds)) return false;

  // Validate playlists
  for (const p of obj.playlists) {
    if (!p || typeof p !== 'object') return false;
    const pl = p as Partial<Playlist>;
    if (typeof pl.id !== 'string' || typeof pl.name !== 'string' || !Array.isArray(pl.songIds)) {
      return false;
    }
  }

  return true;
}

/**
 * Safely merges imported backup into existing data without losing existing items
 */
export function mergeBackupData(
  existing: {
    personalLyrics: Record<string, { lyricsType: 'synced' | 'unsynced'; lines: LyricLine[]; rawLyrics?: string; updatedAt: number }>;
    playlists: Playlist[];
    favoriteIds: string[];
    historyIds: string[];
  },
  imported: BackupData
): {
  personalLyrics: Record<string, { lyricsType: 'synced' | 'unsynced'; lines: LyricLine[]; rawLyrics?: string; updatedAt: number }>;
  playlists: Playlist[];
  favoriteIds: string[];
  historyIds: string[];
  stats: { lyricsAdded: number; playlistsAdded: number; favoritesAdded: number };
} {
  let lyricsAdded = 0;
  let playlistsAdded = 0;
  let favoritesAdded = 0;

  // Merge personal lyrics
  const mergedLyrics = { ...existing.personalLyrics };
  for (const [songId, importedLyric] of Object.entries(imported.personalLyrics)) {
    if (!mergedLyrics[songId] || importedLyric.updatedAt > (mergedLyrics[songId].updatedAt || 0)) {
      mergedLyrics[songId] = importedLyric;
      lyricsAdded++;
    }
  }

  // Merge playlists safely (avoid duplicate IDs, deduplicate songs in each playlist)
  const mergedPlaylists = [...existing.playlists];
  for (const impPl of imported.playlists) {
    const existingIndex = mergedPlaylists.findIndex(p => p.id === impPl.id || p.name.trim().toLowerCase() === impPl.name.trim().toLowerCase());
    if (existingIndex >= 0) {
      // Merge unique songs into existing playlist
      const existingPl = mergedPlaylists[existingIndex];
      const combinedSongIds = Array.from(new Set([...existingPl.songIds, ...impPl.songIds]));
      mergedPlaylists[existingIndex] = {
        ...existingPl,
        songIds: combinedSongIds,
        updatedAt: Math.max(existingPl.updatedAt, impPl.updatedAt),
      };
    } else {
      mergedPlaylists.push({
        id: impPl.id || `playlist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: impPl.name,
        songIds: Array.from(new Set(impPl.songIds)),
        createdAt: impPl.createdAt || Date.now(),
        updatedAt: impPl.updatedAt || Date.now(),
      });
      playlistsAdded++;
    }
  }

  // Merge favorites safely (set union)
  const favSet = new Set(existing.favoriteIds);
  const initialFavSize = favSet.size;
  for (const id of imported.favoriteIds) {
    favSet.add(id);
  }
  favoritesAdded = favSet.size - initialFavSize;
  const mergedFavorites = Array.from(favSet);

  // Merge history
  const histSet = new Set([...existing.historyIds, ...(imported.historyIds || [])]);
  const mergedHistory = Array.from(histSet);

  return {
    personalLyrics: mergedLyrics,
    playlists: mergedPlaylists,
    favoriteIds: mergedFavorites,
    historyIds: mergedHistory,
    stats: { lyricsAdded, playlistsAdded, favoritesAdded },
  };
}
