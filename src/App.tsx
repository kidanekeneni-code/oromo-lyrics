import React from 'react';
import { MusicProvider, useMusic } from './context/MusicContext';
import { HomeView } from './views/HomeView';
import { LibraryView } from './views/LibraryView';
import { FavoritesView } from './views/FavoritesView';
import { SettingsView } from './views/SettingsView';
import { BottomNav } from './components/BottomNav';
import { MiniPlayer } from './components/MiniPlayer';
import { FullPlayer } from './components/FullPlayer';
import { LyricsEditorModal } from './components/LyricsEditorModal';
import { PlaylistModal } from './components/PlaylistModals';
import { SongDetailsModal } from './components/SongDetailsModal';
import { LocateFileModal } from './components/LocateFileModal';
import { ContextMenuModal } from './components/ContextMenuModal';
import { ExternalLinkModal } from './components/ExternalLinkModal';
import { LrcMatcherModal } from './components/LrcMatcherModal';
import { AddSongsToPlaylistModal } from './components/AddSongsToPlaylistModal';

const AppContent: React.FC = () => {
  const { activeTab, toastMessage } = useMusic();

  return (
    <div className="min-h-screen w-full bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] flex flex-col relative overflow-x-hidden transition-colors duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#2B1A12] dark:bg-[#9B2226] text-[#FFF7EA] text-xs font-bold shadow-2xl border border-[#D9A441]/40 max-w-xs text-center"
          style={{ top: 'max(env(safe-area-inset-top, 0px), 16px)' }}
        >
          {toastMessage}
        </div>
      )}

      {/* Main Content */}
      <div className="w-full flex-1 flex flex-col relative min-h-0">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'library' && <LibraryView />}
        {activeTab === 'favorites' && <FavoritesView />}
        {activeTab === 'settings' && <SettingsView />}

        <MiniPlayer />
        <BottomNav />
      </div>

      {/* Song Page (Full Player + Big Lyrics) */}
      <FullPlayer />

      {/* Contextual Menu & Utility Modals */}
      <ContextMenuModal />
      <ExternalLinkModal />
      <LrcMatcherModal />
      <AddSongsToPlaylistModal />
      <LyricsEditorModal />
      <PlaylistModal />
      <SongDetailsModal />
      <LocateFileModal />
    </div>
  );
};

export default function App() {
  return (
    <MusicProvider>
      <AppContent />
    </MusicProvider>
  );
}
