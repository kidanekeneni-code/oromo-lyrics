import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { Home, Library, Heart, Settings } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, language } = useMusic();

  const navItems = [
    { id: 'home' as const, label: t(language, 'nav_home'), icon: Home },
    { id: 'library' as const, label: t(language, 'nav_library'), icon: Library },
    { id: 'favorites' as const, label: t(language, 'nav_favorites'), icon: Heart },
    { id: 'settings' as const, label: t(language, 'nav_settings'), icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#FFF7EA]/95 dark:bg-[#2B1A12]/95 backdrop-blur-md border-t border-[#2B1A12]/15 dark:border-[#FFF7EA]/15"
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)',
      }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-4 items-center px-2 pt-1.5 pb-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#9B2226] dark:text-[#D9A441] font-bold'
                  : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
              }`}
            >
              <Icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
              <span className="text-[11px] mt-0.5 whitespace-nowrap leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
