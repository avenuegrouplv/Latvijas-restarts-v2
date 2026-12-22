import React from 'react';
import { Facebook, Instagram } from 'lucide-react';
import { YOUTH_SOCIAL_LINKS, type YouthSocialLink } from '../../config/nakotnesRestarts';

const TikTokGlyph = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const XGlyph = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

function renderSocialIcon(id: YouthSocialLink['id'], compact = false) {
  const sizeClass = compact ? 'w-4 h-4' : 'w-5 h-5';
  switch (id) {
    case 'instagram':
      return <Instagram className={sizeClass} aria-hidden="true" />;
    case 'facebook':
      return <Facebook className={sizeClass} aria-hidden="true" />;
    case 'tiktok':
      return <TikTokGlyph className={sizeClass} />;
    case 'x':
      return <XGlyph className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />;
  }
}

export const NakotnesSocialBar: React.FC = () => {
  const hasAnyActive = YOUTH_SOCIAL_LINKS.some((s) => Boolean(s.url));

  return (
    <section
      aria-label="Nākotnes restarts sociālie tīkli"
      className="py-8 md:py-10 bg-[#F3F1ED] border-t border-zinc-200/80"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-lg md:text-xl font-bold text-zinc-900">
              Sociālie tīkli
            </h2>
            {hasAnyActive && (
              <p className="font-display text-sm text-zinc-600 mt-1">
                Seko līdzi “Nākotnes restarts” aktivitātēm.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {YOUTH_SOCIAL_LINKS.map((social) => {
              const isConfigured = Boolean(social.url);

              if (isConfigured && social.url) {
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 hover:border-latvia-red hover:text-latvia-red transition-colors font-display text-sm font-semibold min-h-[44px]"
                  >
                    {renderSocialIcon(social.id)}
                    <span>{social.shortLabel}</span>
                    <span className="text-zinc-500 font-normal">· {social.handle || social.name}</span>
                  </a>
                );
              }

              return (
                <div
                  key={social.id}
                  aria-disabled="true"
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/70 border border-dashed border-zinc-300 text-zinc-500 font-display text-sm min-h-[44px] cursor-default select-none"
                >
                  {renderSocialIcon(social.id)}
                  <span className="font-bold text-zinc-700">{social.shortLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{social.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export const NakotnesMobileSocialIcons: React.FC = () => (
  <div className="flex items-center gap-1.5" aria-label="Sociālie tīkli">
    {YOUTH_SOCIAL_LINKS.filter((s) => !s.optional || s.url).map((social) =>
      social.url ? (
        <a
          key={social.id}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.name}
          className="w-10 h-10 rounded-full bg-zinc-100 text-zinc-800 flex items-center justify-center hover:bg-latvia-red hover:text-white transition-colors shrink-0"
        >
          {renderSocialIcon(social.id, true)}
        </a>
      ) : (
        <span
          key={social.id}
          aria-disabled="true"
          title={social.name}
          className="w-10 h-10 rounded-full bg-zinc-100/80 border border-dashed border-zinc-300 text-zinc-400 flex items-center justify-center shrink-0"
        >
          {renderSocialIcon(social.id, true)}
        </span>
      )
    )}
  </div>
);
