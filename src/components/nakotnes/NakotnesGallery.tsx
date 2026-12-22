import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Film, Play, X, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  YOUTH_GALLERY,
  YOUTH_GALLERY_ALBUMS,
  type YouthGalleryAlbum,
  type YouthGalleryItem,
} from '../../config/nakotnesRestarts';

type GalleryFilter = 'all' | 'photo' | 'video';

export const NakotnesGallery: React.FC = () => {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeAlbum, setActiveAlbum] = useState<YouthGalleryAlbum | null>(null);

  const filteredItems: YouthGalleryItem[] = YOUTH_GALLERY.filter((item) => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  const filteredAlbums: YouthGalleryAlbum[] = YOUTH_GALLERY_ALBUMS.filter((album) => {
    if (filter === 'all') return true;
    return album.type === filter;
  });

  const albumMediaItems: YouthGalleryItem[] = activeAlbum
    ? YOUTH_GALLERY.filter((item) => item.type === activeAlbum.type)
    : [];

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null && !activeAlbum) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setActiveAlbum(null);
      } else if (lightboxIndex !== null && e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (lightboxIndex !== null && e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, activeAlbum, filteredItems.length]);

  const hasItems = YOUTH_GALLERY.length > 0;

  return (
    <section
      id="galerija"
      className="py-12 md:py-16 bg-[#F3F1ED]/55 border-t border-zinc-200/70 scroll-mt-[176px] md:scroll-mt-[132px]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight text-zinc-900 mb-3">
              Galerija
            </h2>
            <div className="flex w-20 h-1 overflow-hidden rounded-full mb-4">
              <div className="flex-grow bg-latvia-red" />
              <div className="w-1/4 bg-white" />
              <div className="flex-grow bg-latvia-red" />
            </div>
            <p className="font-display text-base md:text-lg text-zinc-600 leading-relaxed">
              Fotoattēli un īsvideo no mūsu tikšanām, komandas ikdienas un jauniešu iniciatīvām.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-zinc-200/80 self-start md:self-auto max-w-full overflow-x-auto"
            role="tablist"
            aria-label="Galerijas filtrs"
          >
            {[
              { id: 'all' as GalleryFilter, label: 'Visi' },
              { id: 'photo' as GalleryFilter, label: 'Foto galerija' },
              { id: 'video' as GalleryFilter, label: 'Video galerija' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => {
                  setFilter(tab.id);
                  setLightboxIndex(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs md:text-sm font-display font-bold whitespace-nowrap transition-colors min-h-[40px] ${
                  filter === tab.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {hasItems ? (
          filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredItems.map((item, idx) => {
                const isVertical = item.format === 'vertical-reel' || item.format === 'portrait';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group text-left bg-white rounded-2xl overflow-hidden border border-zinc-200/80 shadow-sm hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latvia-red ${
                      isVertical ? 'aspect-[9/16]' : 'aspect-[4/3]'
                    } relative`}
                    aria-label={`Atvērt pilnekrānā: ${item.title}`}
                  >
                    {item.type === 'photo' ? (
                      <img
                        src={item.src}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full relative bg-zinc-900">
                        <video
                          src={item.src}
                          poster={item.poster}
                          preload="metadata"
                          muted
                          playsInline
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-white/90 text-latvia-red flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                            <Play className="w-5 h-5 ml-0.5 fill-current" />
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                      <p className="font-display text-[11px] text-white/80 mb-0.5">
                        {item.type === 'video' ? 'Video galerija' : 'Foto galerija'}
                      </p>
                      <p className="font-display text-xs font-bold leading-snug line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-zinc-200/80 p-8 text-center">
              <p className="font-display text-base text-zinc-600">
                Šajā kategorijā nav materiālu.
              </p>
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch">
            {filteredAlbums.map((album) => {
              const isVideo = album.type === 'video';
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => setActiveAlbum(album)}
                  className={`group rounded-2xl border border-dashed transition-all p-4 flex flex-col items-center justify-center text-center aspect-[4/3] w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latvia-red ${
                    isVideo
                      ? 'bg-zinc-900 text-white border-latvia-red/60 hover:border-latvia-red hover:shadow-md'
                      : 'bg-white text-zinc-900 border-zinc-300/90 hover:border-latvia-red hover:shadow-sm'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-colors ${
                      isVideo
                        ? 'bg-latvia-red/20 text-latvia-red group-hover:bg-latvia-red group-hover:text-white'
                        : 'bg-[#F3F1ED] text-zinc-500 group-hover:bg-latvia-red/10 group-hover:text-latvia-red'
                    }`}
                  >
                    {isVideo ? <Film className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                  </div>
                  <p
                    className={`font-display text-xs font-bold mb-1 transition-colors ${
                      isVideo ? 'text-white' : 'text-zinc-900 group-hover:text-latvia-red'
                    }`}
                  >
                    {album.label}
                  </p>
                  <p
                    className={`font-display text-[11px] leading-snug line-clamp-2 ${
                      isVideo ? 'text-zinc-300' : 'text-zinc-500'
                    }`}
                  >
                    {album.title}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Gallery Overview Modal (opened when clicking any Foto galerija or Video galerija card) */}
      <AnimatePresence>
        {activeAlbum && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeAlbum.label} — ${activeAlbum.title}`}
            onClick={() => setActiveAlbum(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-latvia-red mb-1">
                    {activeAlbum.label}
                  </p>
                  <h3 className="font-display text-2xl font-black text-zinc-900">
                    {activeAlbum.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAlbum(null)}
                  className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 flex items-center justify-center transition-colors shrink-0"
                  aria-label="Aizvērt galeriju"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {albumMediaItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {albumMediaItems.map((media) => {
                    const idxInFiltered = filteredItems.findIndex((i) => i.id === media.id);
                    return (
                      <button
                        key={media.id}
                        type="button"
                        onClick={() => {
                          setActiveAlbum(null);
                          if (idxInFiltered >= 0) {
                            setLightboxIndex(idxInFiltered);
                          }
                        }}
                        className="group rounded-2xl overflow-hidden bg-zinc-100 aspect-[4/3] relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latvia-red"
                      >
                        {media.type === 'photo' ? (
                          <img
                            src={media.src}
                            alt={media.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                            <Play className="w-8 h-8 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="rounded-2xl bg-[#F3F1ED]/70 border border-dashed border-zinc-300 aspect-[4/3] flex items-center justify-center text-zinc-400"
                    >
                      {activeAlbum.type === 'video' ? (
                        <Film className="w-7 h-7" aria-hidden="true" />
                      ) : (
                        <Camera className="w-7 h-7" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 md:top-6 md:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              aria-label="Aizvērt pilnekrāna skatu"
            >
              <X className="w-6 h-6" />
            </button>

            {filteredItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
                  }}
                  className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                  aria-label="Iepriekšējais"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
                  }}
                  className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                  aria-label="Nākamais"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              className="max-w-4xl w-full max-h-[85vh] flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              {activeItem.type === 'photo' ? (
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain"
                />
              ) : (
                <video
                  src={activeItem.src}
                  poster={activeItem.poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[75vh] w-auto max-w-full rounded-2xl bg-black"
                />
              )}
              <div className="text-center text-white">
                <p className="font-display font-bold text-base">{activeItem.title}</p>
                {activeItem.caption && (
                  <p className="font-display text-sm text-white/75 mt-1">{activeItem.caption}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
