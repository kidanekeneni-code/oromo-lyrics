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
      className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none"
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 10px)',
      }}
    >
      <div className="w-full max-w-md pointer-events-auto bg-white/95 dark:bg-[#20212B]/95 backdrop-blur-md border-t sm:border-x sm:rounded-t-2xl border-[#DDD4C5] dark:border-[#384252] shadow-2xl transition-colors flex items-center justify-around px-2 pt-2 pb-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-xl transition-all ${
                isActive
                  ? 'text-[#9E6752] dark:text-[#FED7A5] font-semibold scale-105'
                  : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]/80'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-colors ${
                  isActive ? 'bg-[#9E6752]/20 dark:bg-[#9E6752]/30 text-[#9E6752] dark:text-[#FED7A5]' : ''
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="text-[11px] mt-0.5 tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
