'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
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
    venue: 'RAI Main Hall, Amsterdam',
    date: 'October 2026',
    category: 'Crowd',
    exif: 'Leica M11 · 28mm f/2 · ISO 1600 · 1/250s',
    image: galleryCrowd,
    spanClass: 'md:col-span-2 md:row-span-2 min-h-[360px] md:min-h-[520px]',
  },
  {
    id: 'backstage-walkout',
    title: 'Five Minutes to Doors',
    venue: 'Drumsheds Tunnel, London',
    date: 'September 2026',
    category: 'Backstage',
    exif: 'Leica Q3 · 28mm f/1.7 · ISO 3200 · 1/125s',
    image: galleryTunnel,
    spanClass: 'md:col-span-1 md:row-span-2 min-h-[360px] md:min-h-[520px]',
  },
  {
    id: 'studio-analog-desk',
    title: 'Late-Night Mixdown Session',
    venue: 'Eddy Rady Studio, Amsterdam',
    date: 'August 2026',
    category: 'Studio',
    exif: 'Sony A7R V · 35mm f/1.4 · ISO 800 · 1/60s',
    image: galleryStudio,
    spanClass: 'md:col-span-1 min-h-[260px]',
  },
  {
    id: 'mainstage-beams',
    title: 'Vertical Light Sequence',
    venue: 'Mainstage Closing Set, Antwerp',
    date: 'July 2026',
    category: 'Mainstage',
    exif: 'Leica SL3 · 50mm f/1.4 · ISO 2000 · 1/320s',
    image: heroMainstage,
    spanClass: 'md:col-span-1 min-h-[260px]',
    objectPosition: 'object-right',
  },
  {
    id: 'monolith-visual-wall',
    title: 'Monolith Visual Stage Test',
    venue: 'Production Rehearsal, Utrecht',
    date: 'June 2026',
    category: 'Mainstage',
    exif: 'Hasselblad X2D · 55mm f/2.5 · ISO 400 · 1/100s',
    image: albumHorizon,
    spanClass: 'md:col-span-1 min-h-[260px]',
  },
];

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const subtleParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);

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
    <section
      id="gallery"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-[#050505] border-b border-[#27272A]"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Header & Category Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              04. Live Performance Archive
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              Monochrome frames from stage to studio.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter photography">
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
                  className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border ${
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

        {/* Asymmetric Media-First Bento Grid */}
        <motion.div
          style={{ y: subtleParallaxY }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {visiblePhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative text-left overflow-hidden border border-[#27272A] bg-[#0F0F11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeCategory === 'All' ? photo.spanClass : 'md:col-span-1 min-h-[320px]'
              }`}
            >
              <Image
                src={photo.image}
                alt={`${photo.title} — ${photo.venue}`}
                fill
                referrerPolicy="no-referrer"
                className={`object-cover grayscale contrast-110 transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                  photo.objectPosition ?? 'object-center'
                }`}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

              <div className="absolute top-4 right-4 w-9 h-9 bg-[#050505]/75 border border-[#27272A] flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Maximize2 className="w-4 h-4" />
              </div>

              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-light text-zinc-400">
                  <span>{photo.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{photo.date}</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  {photo.title}
                </h3>
                <p className="text-xs font-light text-zinc-400">{photo.venue}</p>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Fullscreen Editorial Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-[70] bg-[#050505]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
          >
            {/* Lightbox Top Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#27272A] pb-4">
              <div className="flex items-center gap-3 text-xs font-light text-zinc-400">
                <span className="font-bold text-white tabular-nums">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(visiblePhotos.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.venue}</span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex items-center gap-2 border border-[#27272A] bg-[#0F0F11] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#050505] transition-colors"
              >
                <X className="w-4 h-4" />
                Close
              </button>
            </div>

            {/* Center Frame */}
            <div className="relative flex-1 my-6 flex items-center justify-center min-h-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 bg-[#050505]/85 border border-[#27272A] flex items-center justify-center text-white hover:bg-white hover:text-[#050505] transition-colors"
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
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 bg-[#050505]/85 border border-[#27272A] flex items-center justify-center text-white hover:bg-white hover:text-[#050505] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Bottom EXIF & Metadata Bar */}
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
