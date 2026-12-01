'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ArrowRight, ChevronDown, Lock } from 'lucide-react';
import galleryCrowd from '@/src/assets/images/gallery_crowd_laser_1796115763682.jpg';
import albumHorizon from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import merchHoodie from '@/src/assets/images/merch_hoodie_editorial_1796115766815.jpg';
import type { PageId } from '@/components/Navbar';

const METRICS = [
  { value: '42M+', label: 'Streams' },
  { value: '110+', label: 'Mainstage Sets' },
  { value: '28', label: 'Countries' },
  { value: '128 BPM', label: 'Signature Sound' },
];

const SHOWCASE_TILES: Array<{
  page: PageId;
  kicker: string;
  title: string;
  meta: string;
  image: typeof galleryCrowd;
  locked?: boolean;
}> = [
  {
    page: 'events',
    kicker: 'Next Headline',
    title: 'Amsterdam RAI',
    meta: '19 Dec 2026 · 14,000 Cap',
    image: galleryCrowd,
  },
  {
    page: 'music',
    kicker: 'Discography · Locked',
    title: 'Horizon Pulse',
    meta: 'Progressive House · Coming Soon',
    image: albumHorizon,
    locked: true,
  },
  {
    page: 'merch',
    kicker: 'Capsule 01 · Locked',
    title: 'Tour Apparel',
    meta: 'Monochrome Edition · Coming Soon',
    image: merchHoodie,
    locked: true,
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [bioOpen, setBioOpen] = useState(false);

  return (
    <div className="bg-[#050505]">
      {/* Primary Editorial Hero */}
      <section className="py-10 lg:py-16">
        <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Minimal Display Column */}
            <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-6 space-y-10">
              <div className="space-y-5">
                <p className="text-xs font-light tracking-widest text-zinc-400">
                  Amsterdam · Progressive House · Big Room
                </p>

                <h1 className="text-[clamp(2.5rem,4.8vw,4.35rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white [text-wrap:balance]">
                  Sound built for the mainstage.
                </h1>

                <p className="text-base font-light text-zinc-400 leading-relaxed max-w-md">
                  Euphoric progressive melodies engineered for arena scale. 2026–2027 World Tour
                  routing now open.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => onNavigate('booking')}
                    className="inline-flex items-center gap-2 bg-white text-[#050505] px-7 py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                  >
                    Book Now
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('events')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
                  >
                    View Tour Dates
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                  </button>
                </div>

                {/* Expandable Artist Bio Accordion */}
                <div className="pt-4 border-t border-[#27272A]">
                  <button
                    type="button"
                    onClick={() => setBioOpen((prev) => !prev)}
                    aria-expanded={bioOpen}
                    className="w-full flex items-center justify-between text-xs font-light text-zinc-400 hover:text-white transition-colors py-1 cursor-pointer"
                  >
                    <span>Artist Profile &amp; Press Bio</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        bioOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {bioOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 text-xs font-light text-zinc-400 leading-relaxed">
                          DJ Eddy Rady pairs widescreen Progressive House harmonies with peak-hour
                          Big Room momentum. From headline warehouse takeovers in London and
                          Amsterdam to international festival stages across Europe, Asia, and North
                          America, every set is built around live timecode visuals and custom studio
                          edits.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Right Visually Driven Portrait Frame (Monochrome -> Color on Hover) */}
            <div className="group lg:col-span-7 relative min-h-[420px] sm:min-h-[520px] lg:min-h-[600px] overflow-hidden border border-[#27272A] bg-[#0F0F11]">
              <Image
                src="/assets/aistudio/854415946_29714907738111410_4972977561879520154_n_03b5bfaf.jfif"
                alt="DJ Eddy Rady performing behind the decks"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover object-[50%_15%] grayscale contrast-110 transition-[filter,transform] duration-500 ease-out group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-transparent to-transparent pointer-events-none" />

              {/* Top-right Official ER Monogram */}
              <div className="absolute top-5 right-5 bg-[#050505]/75 backdrop-blur-sm border border-[#27272A] p-3">
                <Image
                  src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
                  alt="DJ Eddy Rady ER Monogram"
                  width={36}
                  height={32}
                  referrerPolicy="no-referrer"
                  className="w-8 h-auto brightness-0 invert"
                />
              </div>

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-light text-zinc-400">DJ Eddy Rady</p>
                  <p className="text-base sm:text-lg font-bold tracking-tight text-white">
                    Horizon World Tour 2026–2027
                  </p>
                </div>
                <span className="text-[11px] font-light text-zinc-400 hidden sm:inline">
                  Hover for color
                </span>
              </div>
            </div>
          </div>

          {/* Compact 4-Column Metrics Strip */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#27272A]"
          >
            {METRICS.map((item, idx) => (
              <div
                key={item.label}
                className={`py-6 px-4 sm:px-6 ${
                  idx > 0 ? 'lg:border-l border-[#27272A]' : ''
                } ${idx % 2 === 1 ? 'border-l border-[#27272A]' : ''} ${
                  idx >= 2 ? 'border-t lg:border-t-0 border-[#27272A]' : ''
                }`}
              >
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
                  {item.value}
                </div>
                <div className="mt-1 text-xs font-light text-zinc-500">{item.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Staggered Visual Quick-Access Grid */}
      <section className="py-12 lg:py-20">
        <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Explore
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-xs font-light text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Full Photo Archive
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {SHOWCASE_TILES.map((tile) => (
              <motion.button
                key={tile.page}
                type="button"
                onClick={() => onNavigate(tile.page)}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: EASE_OUT },
                  },
                }}
                className="group relative aspect-[4/3] overflow-hidden border border-[#27272A] bg-[#0F0F11] text-left transition-transform duration-300 ease-out hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Image
                  src={tile.image}
                  alt={tile.title}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover grayscale contrast-110 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/92 via-[#050505]/30 to-transparent" />

                <div className="absolute top-4 right-4 w-8 h-8 border border-white/20 bg-[#050505]/75 flex items-center justify-center text-white opacity-80 group-hover:opacity-100 group-hover:bg-white group-hover:text-[#050505] transition-colors">
                  {tile.locked ? (
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-1">
                  <p className="text-[11px] font-light text-zinc-400">{tile.kicker}</p>
                  <h3 className="text-lg font-bold tracking-tight text-white">{tile.title}</h3>
                  <p className="text-xs font-light text-zinc-400">{tile.meta}</p>
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
