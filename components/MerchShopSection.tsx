'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Bell, CheckCircle2 } from 'lucide-react';
import merchHoodie from '@/src/assets/images/merch_hoodie_editorial_1796115766815.jpg';
import { useFirebase } from '@/components/providers/FirebaseProvider';

const UPCOMING_PIECES = [
  'Obsidian Heavyweight Tour Hoodie — 480gsm French Terry',
  'Horizon Pulse 180g Audiophile Vinyl — Gatefold Pressing',
  'ER Monogram Architectural Tee — 280gsm Boxy Cotton',
  'Monolith 6-Panel Tour Cap & Studio Record Tote',
];

export function MerchShopSection() {
  const { showToast } = useFirebase();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEarlyAccess = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setEmail('');
    showToast(
      'Merch Drop Alert Saved',
      'You will receive early access when the DJ Eddy Rady capsule opens.'
    );
  };

  return (
    <section id="merch" className="py-24 lg:py-32 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              05. Official Merchandise
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              Monochrome tour capsule coming soon.
            </h2>
          </div>
          <p className="text-xs font-semibold tracking-widest text-zinc-300 uppercase">
            Status · Coming Soon
          </p>
        </div>

        {/* Monochrome Capsule Teaser Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 border border-[#27272A] bg-[#0F0F11]"
        >
          <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[380px] border-b lg:border-b-0 lg:border-r border-[#27272A] overflow-hidden bg-[#0A0A0C]">
            <Image
              src={merchHoodie}
              alt="DJ Eddy Rady upcoming monochrome tour hoodie lookbook preview"
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-transparent to-transparent" />
            <div className="absolute top-5 left-5 bg-[#050505]/80 backdrop-blur-sm border border-[#27272A] p-3">
              <Image
                src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
                alt="DJ Eddy Rady ER Monogram"
                width={38}
                height={34}
                referrerPolicy="no-referrer"
                className="w-8 h-auto brightness-0 invert"
              />
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs">
              <span className="font-bold text-white">Capsule 01 · AW26/27</span>
              <span className="font-light text-zinc-300">Limited Edition</span>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-light text-zinc-400">
                <span>Apparel</span>
                <span aria-hidden="true">·</span>
                <span>180g Vinyl</span>
                <span aria-hidden="true">·</span>
                <span>Accessories</span>
                <span aria-hidden="true">·</span>
                <span>Coming Soon</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Official tour apparel and limited vinyl pressings are dropping soon.
              </h3>

              <ul className="space-y-2.5 pt-2 border-t border-[#1E1E22]">
                {UPCOMING_PIECES.map((piece) => (
                  <li
                    key={piece}
                    className="text-xs font-light text-zinc-300 flex items-center gap-2.5"
                  >
                    <span className="text-zinc-600" aria-hidden="true">
                      /
                    </span>
                    <span>{piece}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-[#27272A]">
              {submitted ? (
                <div className="flex items-center gap-3 text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="font-light text-zinc-200">
                    Early access confirmed. You’ll receive the private store link before public
                    release.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleEarlyAccess}
                  noValidate
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email for early store access"
                    aria-label="Email for merchandise early access"
                    className="flex-1 bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Early Access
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
