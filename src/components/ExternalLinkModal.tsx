import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { ExternalLink, X } from 'lucide-react';

export const ExternalLinkModal: React.FC = () => {
  const { externalLinkUrl, closeExternalLink, language } = useMusic();

  if (!externalLinkUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={closeExternalLink}
    >
      <div
        className="w-full max-w-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-3xl p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#9B2226]/15 text-[#9B2226] dark:text-[#D9A441]">
              <ExternalLink size={20} />
            </div>
            <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
              {t(language, 'external_link_notice_title')}
            </h3>
          </div>
          <button
            onClick={closeExternalLink}
            className="p-1 text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA]"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] leading-relaxed">
          {t(language, 'external_link_notice_desc')}
        </p>

        <p className="text-[11px] font-mono text-[#6A5344] dark:text-[#D6C4B2] bg-[#FFF7EA] dark:bg-[#2B1A12] px-3 py-2 rounded-xl truncate border border-[#E5D4B8] dark:border-[#4D3427]">
          {externalLinkUrl}
        </p>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            onClick={closeExternalLink}
            className="min-h-[40px] px-4 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
          >
            {t(language, 'cancel_btn')}
          </button>
          <a
            href={externalLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeExternalLink}
            className="min-h-[40px] px-4 bg-[#9B2226] text-[#FFF7EA] rounded-xl text-xs font-bold shadow-md inline-flex items-center gap-1.5"
          >
            <span>{t(language, 'external_link_continue')}</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  );
};
