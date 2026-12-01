'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';
import { Play, Pause, ArrowDownRight } from 'lucide-react';
import heroMainstage from '@/src/assets/images/hero_eddy_mainstage_1796115764444.jpg';
import { DISCOGRAPHY } from '@/lib/catalog';
import { useAudioPlayer } from '@/components/providers/AudioProvider';

const CREDENTIALS = [
  { value: '42M+', label: 'Global Streams · 2024–2026' },
  { value: '110+', label: 'Mainstage & Arena Sets' },
  { value: '28', label: 'Countries Toured Worldwide' },
  { value: '128 BPM', label: 'Progressive & Big Room Sound' },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

  const { currentTrack, isPlaying, playTrack } = useAudioPlayer();
  const flagshipTrack = DISCOGRAPHY[0];
  const isFlagshipPlaying = isPlaying && currentTrack?.id === flagshipTrack.id;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative pt-[96px] lg:pt-[112px] bg-[#050505] overflow-hidden"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10">
        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Typographic Anchor */}
          <motion.div
            style={{ y: copyY }}
            className="lg:col-span-5 flex flex-col justify-between py-4 lg:py-8 space-y-10"
          >
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3 text-xs font-light tracking-wider text-zinc-400"
              >
                <span>Amsterdam</span>
                <span aria-hidden="true">/</span>
                <span>Progressive House &amp; Big Room</span>
                <span aria-hidden="true">/</span>
                <span>2026–2027 World Tour</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(2.5rem,4.6vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white [text-wrap:balance]"
              >
                Sound built for the mainstage horizon.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-base font-light text-zinc-400 leading-[1.7] max-w-lg"
              >
                DJ Eddy Rady fuses euphoric progressive architecture with precision big-room energy.
                Preview the new catalog in real time, explore global arena dates, and step inside
                the member-only backstage community.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => playTrack(flagshipTrack)}
                  className="inline-flex items-center gap-3 bg-white text-[#050505] px-6 py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                >
                  {isFlagshipPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  {isFlagshipPlaying ? 'Pause Horizon Pulse' : 'Play Horizon Pulse'}
                </button>

                <a
                  href="#tour"
                  className="inline-flex items-center gap-2 border border-[#27272A] bg-[#0F0F11] text-white px-6 py-3.5 text-xs font-semibold tracking-wide hover:border-white/50 hover:bg-[#16161A] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  2026–2027 Tour Dates
                  <ArrowDownRight className="w-4 h-4" />
                </a>
              </div>

              <div className="pt-4 border-t border-[#27272A] flex items-center justify-between text-xs font-light text-zinc-500">
                <span>Latest Single · Horizon Pulse (ER-042)</span>
                <span className="tabular-nums text-zinc-300">128 BPM · F#m</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Parallax Photographic Visual Frame */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] lg:min-h-[560px] overflow-hidden border border-[#27272A] bg-[#0F0F11]">
            <motion.div
              style={{ y: imageY, scale: imageScale }}
              className="absolute inset-0 w-full h-full"
            >
              <Image
                src={heroMainstage}
                alt="DJ Eddy Rady performing on a festival mainstage framed by vertical monochrome light beams"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover object-center grayscale contrast-110"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </motion.div>

            {/* Measured Editorial Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/25 to-transparent pointer-events-none" />

            {/* Top-right Official ER Monogram Signature */}
            <div className="absolute top-5 right-5 bg-[#050505]/80 backdrop-blur-sm border border-[#27272A] p-3">
              <Image
                src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
                alt="ER Monogram"
                width={42}
                height={37}
                referrerPolicy="no-referrer"
                className="w-9 h-auto brightness-0 invert"
              />
            </div>

            {/* Bottom Frame Editorial Caption */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-light text-zinc-400">Live Archive · Mainstage</p>
                <p className="text-lg font-bold tracking-tight text-white">
                  Horizon World Tour — Opening Sequence
                </p>
              </div>
              <p className="text-xs font-light text-zinc-400 tabular-nums">
                Amsterdam RAI · 14,000 Capacity
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Credential Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#27272A]">
          {CREDENTIALS.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25 + index * 0.06 }}
              className={`py-7 px-4 sm:px-6 ${
                index > 0 ? 'lg:border-l border-[#27272A]' : ''
              } ${index % 2 === 1 ? 'border-l border-[#27272A]' : ''} ${
                index >= 2 ? 'border-t lg:border-t-0 border-[#27272A]' : ''
              }`}
            >
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
                {item.value}
              </div>
              <div className="mt-1.5 text-xs font-light text-zinc-400">{item.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Subtle Editorial Marquee Divider */}
      <div className="mt-14 border-b border-[#27272A] py-4 overflow-hidden select-none">
        <div className="flex whitespace-nowrap animate-marquee text-xs font-light tracking-[0.22em] text-zinc-500">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10">
              <span>PROGRESSIVE HOUSE</span>
              <span aria-hidden="true">·</span>
              <span>BIG ROOM ANTHEMS</span>
              <span aria-hidden="true">·</span>
              <span>HORIZON PULSE 2026</span>
              <span aria-hidden="true">·</span>
              <span>AMSTERDAM · LONDON · TOKYO · MIAMI</span>
              <span aria-hidden="true">·</span>
              <span>DJ EDDY RADY STUDIO</span>
              <span aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
