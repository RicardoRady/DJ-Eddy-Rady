'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, X, Check, ArrowRight } from 'lucide-react';
import albumHorizon from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import merchHoodie from '@/src/assets/images/merch_hoodie_editorial_1796115766815.jpg';

export type LockedCategory = 'music' | 'merch';

const CATEGORY_CONTENT: Record<
  LockedCategory,
  {
    kicker: string;
    title: string;
    summary: string;
    cta: string;
    placeholder: string;
    image: typeof albumHorizon;
    imageAlt: string;
  }
> = {
  music: {
    kicker: 'Discography · Locked Category',
    title: 'Music — Coming Soon',
    summary:
      'Upcoming Progressive House and Big Room releases, club edits, and full live sets are currently locked ahead of launch.',
    cta: 'Notify Me',
    placeholder: 'you@domain.com',
    image: albumHorizon,
    imageAlt: 'DJ Eddy Rady Horizon Pulse upcoming album cover',
  },
  merch: {
    kicker: 'Capsule 01 · Locked Category',
    title: 'Merch — Coming Soon',
    summary:
      'Limited monochrome heavyweight tour hoodies, oversized tees, and studio caps are locked until the official capsule drop.',
    cta: 'Early Access',
    placeholder: 'you@domain.com',
    image: merchHoodie,
    imageAlt: 'DJ Eddy Rady monochrome capsule hoodie preview',
  },
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ComingSoonModal({
  category,
  onClose,
}: {
  category: LockedCategory | null;
  onClose: () => void;
}) {
  const [email, setEmail] = useState('');
  const [submittedFor, setSubmittedFor] = useState<Record<LockedCategory, boolean>>({
    music: false,
    merch: false,
  });

  useEffect(() => {
    if (!category) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [category, onClose]);

  const content = category ? CATEGORY_CONTENT[category] : null;
  const isSubmitted = category ? submittedFor[category] : false;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!category || !email.trim()) return;
    setSubmittedFor((prev) => ({ ...prev, [category]: true }));
    setEmail('');
  };

  return (
    <AnimatePresence>
      {category && content && (
        <motion.div
          key="coming-soon-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="locked-modal-title"
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_OUT }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg bg-[#0A0A0C] border border-[#27272A] overflow-hidden shadow-2xl"
          >
            {/* Visual Preview Header */}
            <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#0F0F11] border-b border-[#27272A]">
              <Image
                src={content.image}
                alt={content.imageAlt}
                fill
                referrerPolicy="no-referrer"
                className="object-cover grayscale contrast-125 brightness-75 scale-[1.02]"
                sizes="(max-width: 640px) 100vw, 512px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/45 to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border border-white/25 bg-[#050505]/80 backdrop-blur-sm flex items-center justify-center text-white">
                  <Lock className="w-5 h-5" />
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Coming Soon popup"
                className="absolute top-4 right-4 w-10 h-10 bg-[#050505]/80 border border-[#27272A] hover:border-white text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-light tracking-widest text-zinc-400">
                  {content.kicker}
                </p>
                <h2
                  id="locked-modal-title"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]"
                >
                  {content.title}
                </h2>
                <p className="text-sm font-light text-zinc-400 leading-relaxed">
                  {content.summary}
                </p>
              </div>

              {isSubmitted ? (
                <div className="flex items-center gap-3 border border-[#27272A] bg-[#0F0F11] px-4 py-3.5 text-xs text-white">
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="font-light">
                    You&apos;re on the list. We&apos;ll notify you as soon as this category unlocks.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={content.placeholder}
                    aria-label="Email address for launch notification"
                    className="flex-1 bg-[#050505] border border-[#27272A] px-4 py-3 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-5 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {content.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}

              <div className="pt-2 border-t border-[#18181B] flex items-center justify-between text-xs">
                <span className="font-light text-zinc-500">DJ Eddy Rady · 2026</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="font-light text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
