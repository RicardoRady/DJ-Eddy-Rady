'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Bell, CheckCircle2 } from 'lucide-react';
import albumHorizonCover from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import { useFirebase } from '@/components/providers/FirebaseProvider';

export function DiscographySection() {
  const { showToast } = useFirebase();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setEmail('');
    showToast('Music Release Alert Saved', 'You will be notified the moment the catalog launches.');
  };

  return (
    <section id="music" className="py-24 lg:py-32 bg-[#050505] border-b border-[#27272A]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              01. Music &amp; Discography
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              New music catalog coming soon.
            </h2>
          </div>
          <p className="text-xs font-semibold tracking-widest text-zinc-300 uppercase">
            Status · Coming Soon
          </p>
        </div>

        {/* Monochrome Coming Soon Feature Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 border border-[#27272A] bg-[#0F0F11]"
        >
          <div className="lg:col-span-5 relative min-h-[300px] sm:min-h-[360px] border-b lg:border-b-0 lg:border-r border-[#27272A] overflow-hidden bg-[#050505]">
            <Image
              src={albumHorizonCover}
              alt="DJ Eddy Rady upcoming music catalog monochrome cover"
              fill
              referrerPolicy="no-referrer"
              className="object-cover grayscale"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs">
              <span className="font-bold tracking-wide text-white">ER-042 · Horizon Pulse</span>
              <span className="font-light text-zinc-300">Mastering in Progress</span>
            </div>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-light text-zinc-400">
                <span>Progressive House</span>
                <span aria-hidden="true">·</span>
                <span>Big Room</span>
                <span aria-hidden="true">·</span>
                <span>Melodic Progressive</span>
                <span aria-hidden="true">·</span>
                <span>Coming Soon</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                The interactive discography and full audio preview vault are launching shortly.
              </h3>

              <p className="text-sm font-light text-zinc-400 leading-relaxed max-w-xl">
                Unreleased mainstage IDs, festival edits, and studio mixes from DJ Eddy Rady are
                currently in final mastering. Register below to get notified first when track
                previews and streaming links go live.
              </p>
            </div>

            <div className="pt-6 border-t border-[#27272A]">
              {submitted ? (
                <div className="flex items-center gap-3 text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="font-light text-zinc-200">
                    You’re on the release list. We’ll notify you when the music library opens.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleNotify}
                  noValidate
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email for first listen"
                    aria-label="Email for music launch notification"
                    className="flex-1 bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Notify Me
                  </button>
                </form>
              )}
              {error && <p className="mt-2.5 text-xs text-zinc-300">{error}</p>}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
