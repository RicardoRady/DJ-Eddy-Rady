'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle2, ChevronDown } from 'lucide-react';
import albumHorizonCover from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import { useFirebase } from '@/components/providers/FirebaseProvider';

const UPCOMING_RELEASES = [
  { cat: 'ER-042', title: 'Horizon Pulse', meta: 'Progressive House · 128 BPM · 03:42' },
  { cat: 'ER-041', title: 'Obsidian Drop', meta: 'Big Room · 130 BPM · 03:18' },
  { cat: 'ER-039', title: 'Afterglow Over Amsterdam', meta: 'Melodic Progressive · 126 BPM · 04:05' },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DiscographySection() {
  const { showToast } = useFirebase();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracklistOpen, setTracklistOpen] = useState(false);

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setEmail('');
    showToast('Release Alert Saved', 'You will be notified when the music vault opens.');
  };

  return (
    <section className="py-12 lg:py-20 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-light tracking-widest text-zinc-500">
              Music · Progressive House &amp; Big Room
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
              Coming Soon.
            </h1>
          </div>
          <p className="text-xs font-light text-zinc-400">ER-042 · Final Mastering</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border border-[#27272A] bg-[#0F0F11]"
        >
          <div className="group lg:col-span-6 relative min-h-[340px] sm:min-h-[440px] border-b lg:border-b-0 lg:border-r border-[#27272A] overflow-hidden bg-[#050505]">
            <Image
              src={albumHorizonCover}
              alt="Horizon Pulse cover artwork"
              fill
              priority
              referrerPolicy="no-referrer"
              className="object-cover grayscale transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs">
              <span className="font-bold text-white">Horizon Pulse</span>
              <span className="font-light text-zinc-400 tabular-nums">128 BPM · F#m</span>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-10">
            <div className="space-y-4">
              <p className="text-xs font-light text-zinc-400">
                Discography Vault · Previews Launching Soon
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                New studio releases &amp; live mainstage edits.
              </h2>
              <p className="text-sm font-light text-zinc-400 leading-relaxed max-w-md">
                Sign up for instant access when the interactive preview library goes live.
              </p>
            </div>

            <div className="space-y-6">
              {submitted ? (
                <div className="flex items-center gap-3 text-sm text-white py-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="font-light text-zinc-200">
                    Alert confirmed for launch day.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleNotify} noValidate className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email for music launch notification"
                    className="flex-1 bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Notify Me
                  </button>
                </form>
              )}
              {error && <p className="text-xs text-zinc-300">{error}</p>}

              {/* Expandable Upcoming Tracklist Accordion */}
              <div className="pt-4 border-t border-[#27272A]">
                <button
                  type="button"
                  onClick={() => setTracklistOpen((prev) => !prev)}
                  aria-expanded={tracklistOpen}
                  className="w-full flex items-center justify-between text-xs font-light text-zinc-400 hover:text-white transition-colors py-1 cursor-pointer"
                >
                  <span>Upcoming Tracklist ({UPCOMING_RELEASES.length})</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      tracklistOpen ? 'rotate-180 text-white' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {tracklistOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 divide-y divide-[#1E1E22]">
                        {UPCOMING_RELEASES.map((track) => (
                          <div
                            key={track.cat}
                            className="py-2.5 flex items-center justify-between gap-4 text-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-zinc-500 tabular-nums">{track.cat}</span>
                              <span className="font-semibold text-white truncate">
                                {track.title}
                              </span>
                            </div>
                            <span className="font-light text-zinc-400 tabular-nums shrink-0 hidden sm:inline">
                              {track.meta}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
