'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Maximize2, Camera } from 'lucide-react';
import heroMainstage from '@/src/assets/images/hero_eddy_mainstage_1796115764444.jpg';
import galleryCrowd from '@/src/assets/images/gallery_crowd_laser_1796115763682.jpg';
import galleryStudio from '@/src/assets/images/gallery_studio_console_1796115766170.jpg';
import galleryTunnel from '@/src/assets/images/gallery_backstage_tunnel_1796115765183.jpg';
import albumHorizon from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';

type GalleryCategory = 'All' | 'Mainstage' | 'Crowd' | 'Studio' | 'Backstage';

interface GalleryPhoto {
  id: string;
  title: string;
  venue: string;
  date: string;
  category: Exclude<GalleryCategory, 'All'>;
  exif: string;
  image: StaticImageData;
  spanClass: string;
  objectPosition?: string;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Mainstage',
  'Crowd',
  'Studio',
  'Backstage',
];

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'arena-booth-pov',
    title: 'Horizon Rig — Booth POV',
    venue: 'Amsterdam RAI',
    date: 'Oct 2026',
    category: 'Crowd',
    exif: 'Leica M11 · 28mm f/2 · ISO 1600',
    image: galleryCrowd,
    spanClass: 'md:col-span-2 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[540px]',
  },
  {
    id: 'backstage-walkout',
    title: 'Five Minutes to Doors',
    venue: 'Drumsheds, London',
    date: 'Sep 2026',
    category: 'Backstage',
    exif: 'Leica Q3 · 28mm f/1.7 · ISO 3200',
    image: galleryTunnel,
    spanClass: 'md:col-span-1 md:row-span-2 aspect-[4/5] md:aspect-auto md:min-h-[540px]',
  },
  {
    id: 'studio-analog-desk',
    title: 'Late-Night Mixdown',
    venue: 'Amsterdam Studio',
    date: 'Aug 2026',
    category: 'Studio',
    exif: 'Sony A7R V · 35mm f/1.4 · ISO 800',
    image: galleryStudio,
    spanClass: 'md:col-span-1 aspect-[4/3]',
  },
  {
    id: 'mainstage-beams',
    title: 'Vertical Light Sequence',
    venue: 'Antwerp Mainstage',
    date: 'Jul 2026',
    category: 'Mainstage',
    exif: 'Leica SL3 · 50mm f/1.4 · ISO 2000',
    image: heroMainstage,
    spanClass: 'md:col-span-1 aspect-[4/3]',
    objectPosition: 'object-right',
  },
  {
    id: 'monolith-visual-wall',
    title: 'Monolith Visual Test',
    venue: 'Utrecht Rehearsal',
    date: 'Jun 2026',
    category: 'Mainstage',
    exif: 'Hasselblad X2D · 55mm f/2.5 · ISO 400',
    image: albumHorizon,
    spanClass: 'md:col-span-1 aspect-[4/3]',
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos = useMemo(() => {
    if (activeCategory === 'All') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, visiblePhotos.length]);

  const activePhoto = lightboxIndex !== null ? visiblePhotos[lightboxIndex] ?? null : null;

  return (
    <section className="py-14 lg:py-24 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              Visual Archive · Live &amp; Studio
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
              Gallery.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter gallery">
            {GALLERY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    active
                      ? 'bg-white text-[#050505] border-white font-bold'
                      : 'bg-[#0F0F11] text-zinc-400 border-[#27272A] font-light hover:text-white hover:border-zinc-500'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Staggered Media-First Grid */}
        <motion.div
          key={activeCategory}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {visiblePhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.42, ease: EASE_OUT },
                },
              }}
              className={`group relative text-left overflow-hidden border border-[#27272A] hover:border-zinc-400 bg-[#0F0F11] transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeCategory === 'All' ? photo.spanClass : 'md:col-span-1 aspect-[4/3]'
              }`}
            >
              <Image
                src={photo.image}
                alt={`${photo.title} — ${photo.venue}`}
                fill
                priority={idx === 0}
                referrerPolicy="no-referrer"
                className={`object-cover grayscale contrast-110 transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                  photo.objectPosition ?? 'object-center'
                }`}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/92 via-[#050505]/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

              <div className="absolute top-4 right-4 w-9 h-9 bg-[#050505]/75 border border-[#27272A] flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Maximize2 className="w-4 h-4" />
              </div>

              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <p className="text-[11px] font-light text-zinc-400">
                  {photo.category} · {photo.date}
                </p>
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  {photo.title}
                </h2>
                <p className="text-xs font-light text-zinc-300/80">{photo.venue}</p>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-[70] bg-[#050505]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#27272A] pb-4">
              <div className="flex items-center gap-3 text-xs font-light text-zinc-400">
                <span className="font-bold text-white tabular-nums">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(visiblePhotos.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.venue}</span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex items-center gap-2 border border-[#27272A] bg-[#0F0F11] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#050505] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                Close
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 my-6 flex items-center justify-center min-h-0"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 bg-[#050505]/85 border border-[#27272A] flex items-center justify-center text-white hover:bg-white hover:text-[#050505] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="relative w-full max-w-5xl h-full max-h-[72vh] overflow-hidden border border-[#27272A] bg-[#0A0A0C]">
                <Image
                  src={activePhoto.image}
                  alt={activePhoto.title}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-contain grayscale"
                  sizes="90vw"
                />
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % visiblePhotos.length)}
                aria-label="Next photo"
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 bg-[#050505]/85 border border-[#27272A] flex items-center justify-center text-white hover:bg-white hover:text-[#050505] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="border-t border-[#27272A] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">{activePhoto.title}</h3>
                <p className="text-xs font-light text-zinc-400">
                  {activePhoto.venue} · {activePhoto.date}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-light text-zinc-400 tabular-nums">
                <Camera className="w-3.5 h-3.5 text-zinc-500" />
                <span>{activePhoto.exif}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
