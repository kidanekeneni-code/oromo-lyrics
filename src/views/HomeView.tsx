import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { searchSongs } from '../utils/search';
import { Search, X, Globe, WifiOff } from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    allSongs,
    catalogSongs,
    favorites,
    language,
    setLanguage,
    setContextMenuSong,
    isOnline,
    saveScrollPosition,
    getScrollPosition,
  } = useMusic();

  const [query, setQuery] = useState('');
  const [homeFilter, setHomeFilter] = useState<'all' | 'catalog' | 'favorites'>('all');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = getScrollPosition('home');
    }
  }, [getScrollPosition]);

  const baseList = useMemo(() => {
    if (homeFilter === 'catalog') return catalogSongs;
    if (homeFilter === 'favorites') {
      return favorites
        .map((id) => allSongs.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => s !== undefined);
    }
    return allSongs;
  }, [homeFilter, allSongs, catalogSongs, favorites]);

  const displayedResults = useMemo(() => {
    if (query.trim()) {
      return searchSongs(allSongs, query);
    }
    return baseList.map((song) => ({
      song,
      matchedField: 'title' as const,
      matchedSnippet: undefined,
    }));
  }, [query, allSongs, baseList]);

  const contextSongs = useMemo(
    () => displayedResults.map((r) => r.song),
    [displayedResults]
  );

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => saveScrollPosition('home', e.currentTarget.scrollTop)}
      className="flex-1 min-h-0 overflow-y-auto px-4 pb-36"
    >
      <div className="max-w-5xl mx-auto">
        <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

        {/* Big Title Header + Language Switch */}
        <header className="pt-2 pb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#2B1A12] dark:text-[#FFF7EA] leading-tight break-words">
              {t(language, 'home_title')}
            </h1>
            <p className="text-sm sm:text-base text-[#6A5344] dark:text-[#D6C4B2] mt-1 font-medium">
              {t(language, 'home_subtitle')}
            </p>
          </div>

          <button
            onClick={() => setLanguage(language === 'om' ? 'en' : 'om')}
            className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1.5 hover:border-[#9B2226] flex-shrink-0"
            aria-label={t(language, 'settings_language')}
          >
            <Globe size={15} className="text-[#9B2226] dark:text-[#D9A441]" />
            <span>{language === 'om' ? 'OM' : 'EN'}</span>
          </button>
        </header>

        {/* Subtle Offline Notice */}
        {!isOnline && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-[#2E6B4F]/15 border border-[#2E6B4F]/30 text-xs font-semibold text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-2">
            <WifiOff size={15} className="text-[#2E6B4F] flex-shrink-0" />
            <span>{t(language, 'offline_notice')}</span>
          </div>
        )}

        {/* Big Search Input */}
        <div className="pb-4">
          <div className="relative flex items-center">
            <Search
              size={20}
              className="absolute left-4 text-[#6A5344] dark:text-[#D6C4B2] pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(language, 'search_placeholder')}
              className={`w-full h-14 pl-11 ${query ? 'pr-11' : 'pr-4'} bg-white dark:bg-[#332017] border-2 border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl text-[15px] sm:text-base text-[#2B1A12] dark:text-[#FFF7EA] placeholder:text-[#6A5344]/80 dark:placeholder:text-[#D6C4B2]/70 focus:outline-none focus:border-[#9B2226] shadow-sm transition-colors`}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label={t(language, 'close_btn')}
                className="absolute right-2 w-10 h-10 rounded-xl flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA]"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Few Big Filter Buttons */}
        {!query.trim() && (
          <div className="flex flex-wrap items-center gap-2 pb-5">
            <button
              onClick={() => setHomeFilter('all')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                homeFilter === 'all'
                  ? 'bg-[#9B2226] text-[#FFF7EA]'
                  : 'bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#D9A441]'
              }`}
            >
              {t(language, 'all_songs')} ({allSongs.length})
            </button>
            <button
              onClick={() => setHomeFilter('catalog')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                homeFilter === 'catalog'
                  ? 'bg-[#9B2226] text-[#FFF7EA]'
                  : 'bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#D9A441]'
              }`}
            >
              {t(language, 'tab_catalog')} ({catalogSongs.length})
            </button>
            <button
              onClick={() => setHomeFilter('favorites')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                homeFilter === 'favorites'
                  ? 'bg-[#9B2226] text-[#FFF7EA]'
                  : 'bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#D9A441]'
              }`}
            >
              {t(language, 'nav_favorites')} ({favorites.length})
            </button>
          </div>
        )}

        {/* Search Results Count */}
        {query.trim() && (
          <p className="text-xs font-bold uppercase tracking-wider text-[#6A5344] dark:text-[#D6C4B2] pb-3">
            {t(language, 'search_results')} ({displayedResults.length})
          </p>
        )}

        {/* Big Song Cards Grid */}
        {displayedResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedResults.map(({ song, matchedField, matchedSnippet }) => (
              <SongRow
                key={song.id}
                song={song}
                contextList={contextSongs}
                matchedSnippet={matchedField === 'lyrics' ? matchedSnippet : undefined}
                onOpenMenu={(s) => setContextMenuSong(s)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center space-y-2">
            <p className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
              {query.trim() ? t(language, 'search_empty') : t(language, 'favorites_empty')}
            </p>
            <p className="text-sm text-[#6A5344] dark:text-[#D6C4B2]">
              {query.trim() ? `"${query}"` : t(language, 'favorites_empty_desc')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
