import { Song, RepeatMode } from '../types';

/**
 * Determines next song index based on repeat and shuffle rules
 */
export function getNextSongIndex(
  currentIndex: number,
  totalSongs: number,
  repeatMode: RepeatMode,
  isShuffled: boolean,
  shuffledIndices: number[]
): number | null {
  if (totalSongs === 0) return null;
  if (totalSongs === 1) {
    if (repeatMode === 'off') return null;
    return 0;
  }

  if (repeatMode === 'one') {
    return currentIndex;
  }

  if (isShuffled && shuffledIndices.length === totalSongs) {
    const posInShuffled = shuffledIndices.indexOf(currentIndex);
    if (posInShuffled >= 0 && posInShuffled < shuffledIndices.length - 1) {
      return shuffledIndices[posInShuffled + 1];
    }
    // End of shuffled list
    if (repeatMode === 'all') {
      return shuffledIndices[0];
    }
    return null;
  }

  // Normal order
  if (currentIndex < totalSongs - 1) {
    return currentIndex + 1;
  }

  if (repeatMode === 'all') {
    return 0;
  }

  return null;
}

/**
 * Determines previous song index
 */
export function getPreviousSongIndex(
  currentIndex: number,
  totalSongs: number,
  repeatMode: RepeatMode,
  isShuffled: boolean,
  shuffledIndices: number[]
): number | null {
  if (totalSongs === 0) return null;
  if (totalSongs === 1) return 0;

  if (repeatMode === 'one') {
    return currentIndex;
  }

  if (isShuffled && shuffledIndices.length === totalSongs) {
    const posInShuffled = shuffledIndices.indexOf(currentIndex);
    if (posInShuffled > 0) {
      return shuffledIndices[posInShuffled - 1];
    }
    if (repeatMode === 'all') {
      return shuffledIndices[shuffledIndices.length - 1];
    }
    return shuffledIndices[0];
  }

  if (currentIndex > 0) {
    return currentIndex - 1;
  }

  if (repeatMode === 'all') {
    return totalSongs - 1;
  }

  return 0;
}

/**
 * Generates shuffled array of indices keeping currentIndex first if specified
 */
export function generateShuffledIndices(total: number, currentIndex: number = 0): number[] {
  if (total <= 0) return [];
  const indices = Array.from({ length: total }, (_, i) => i);
  // Fisher-Yates shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  // Move current index to front
  if (currentIndex >= 0 && currentIndex < total) {
    const currentPos = indices.indexOf(currentIndex);
    if (currentPos !== -1) {
      indices.splice(currentPos, 1);
      indices.unshift(currentIndex);
    }
  }
  return indices;
}
