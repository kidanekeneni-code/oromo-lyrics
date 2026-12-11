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
import { WelcomeModal } from './components/WelcomeModal';

const AppContent: React.FC = () => {
  const { activeTab, toastMessage } = useMusic();

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col relative overflow-hidden transition-colors duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#9E6752] text-[#FED7A5] text-xs font-semibold shadow-2xl animate-in fade-in slide-in-from-top-2 border border-[#FED7A5]/20 max-w-xs text-center"
          style={{ top: 'max(env(safe-area-inset-top, 0px), 16px)' }}
        >
          {toastMessage}
        </div>
      )}

      {/* Main Container Viewport (Centered for desktop, full mobile) */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col relative h-full">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'library' && <LibraryView />}
        {activeTab === 'favorites' && <FavoritesView />}
        {activeTab === 'settings' && <SettingsView />}

        {/* Mini Player */}
        <MiniPlayer />

        {/* Fixed 4-Destination Bottom Navigation */}
        <BottomNav />
      </div>

      {/* Full Music Player Overlay */}
      <FullPlayer />

      {/* Lyrics Editor & Synchronization Modal */}
      <LyricsEditorModal />

      {/* Playlist Selector Modal */}
      <PlaylistModal />

      {/* Song Details Modal */}
      <SongDetailsModal />

      {/* Locate Missing File Modal */}
      <LocateFileModal />

      {/* First-Launch Welcome Experience */}
      <WelcomeModal />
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
