import { Song } from '../types';

export interface SearchResultItem {
  song: Song;
  matchedField: 'title' | 'artist' | 'album' | 'lyrics';
  matchedSnippet?: string;
}

/**
 * Searches across songs by title, artist, album, and lyric lines
 */
export function searchSongs(songs: Song[], query: string): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return songs.map(s => ({ song: s, matchedField: 'title' }));

  const results: SearchResultItem[] = [];

  for (const song of songs) {
    const titleMatch = song.title.toLowerCase().includes(q);
    const artistMatch = song.artist.toLowerCase().includes(q);
    const albumMatch = song.album?.toLowerCase().includes(q);

    if (titleMatch) {
      results.push({ song, matchedField: 'title' });
      continue;
    }

    if (artistMatch) {
      results.push({ song, matchedField: 'artist' });
      continue;
    }

    if (albumMatch) {
      results.push({ song, matchedField: 'album' });
      continue;
    }

    // Check lyrics
    let lyricMatchSnippet: string | undefined;
    if (song.lyrics && song.lyrics.length > 0) {
      const matchingLine = song.lyrics.find(l => l.text.toLowerCase().includes(q));
      if (matchingLine) {
        lyricMatchSnippet = matchingLine.text;
      }
    } else if (song.rawLyrics && song.rawLyrics.toLowerCase().includes(q)) {
      const line = song.rawLyrics.split('\n').find(l => l.toLowerCase().includes(q));
      if (line) lyricMatchSnippet = line.trim();
    }

    if (lyricMatchSnippet) {
      results.push({
        song,
        matchedField: 'lyrics',
        matchedSnippet: lyricMatchSnippet,
      });
    }
  }

  return results;
}
