'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle2, ChevronDown } from 'lucide-react';
import merchHoodie from '@/src/assets/images/merch_hoodie_editorial_1796115766815.jpg';
import { useFirebase } from '@/components/providers/FirebaseProvider';

const CAPSULE_SPECS = [
  { item: 'Heavyweight Tour Hoodie', detail: '480gsm Organic French Terry · S–XXL' },
  { item: 'Horizon Pulse Vinyl', detail: '180g Double LP · Matte Gatefold' },
  { item: 'ER Monogram Tee', detail: '280gsm Boxy Cotton · S–XXL' },
  { item: 'Monolith Cap & Record Tote', detail: 'Brushed Twill & 16oz Canvas' },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MerchShopSection() {
  const { showToast } = useFirebase();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [specsOpen, setSpecsOpen] = useState(false);

  const handleEarlyAccess = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setEmail('');
    showToast('Early Access Saved', 'You will receive the private store link ahead of drop.');
  };

  return (
    <section className="py-12 lg:py-20 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-light tracking-widest text-zinc-500">
              Official Store · Capsule 01
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
              Coming Soon.
            </h1>
          </div>
          <p className="text-xs font-light text-zinc-400">AW26/27 · Limited Run</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border border-[#27272A] bg-[#0F0F11]"
        >
          <div className="group lg:col-span-6 relative min-h-[340px] sm:min-h-[440px] border-b lg:border-b-0 lg:border-r border-[#27272A] overflow-hidden bg-[#0A0A0C]">
            <Image
              src={merchHoodie}
              alt="DJ Eddy Rady upcoming monochrome tour hoodie"
              fill
              priority
              referrerPolicy="no-referrer"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-transparent to-transparent" />
            <div className="absolute top-5 left-5 bg-[#050505]/80 backdrop-blur-sm border border-[#27272A] p-3">
              <Image
                src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
                alt="DJ Eddy Rady ER Monogram"
                width={34}
                height={30}
                referrerPolicy="no-referrer"
                className="w-7 h-auto brightness-0 invert"
              />
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs">
              <span className="font-bold text-white">Obsidian Heavyweight Hoodie</span>
              <span className="font-light text-zinc-400">480gsm Terry</span>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-10">
            <div className="space-y-4">
              <p className="text-xs font-light text-zinc-400">
                Apparel · 180g Vinyl · Accessories
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Monochrome tour apparel &amp; collector pressings.
              </h2>
              <p className="text-sm font-light text-zinc-400 leading-relaxed max-w-md">
                Join the private list for 24-hour early access before public drop.
              </p>
            </div>

            <div className="space-y-6">
              {submitted ? (
                <div className="flex items-center gap-3 text-sm text-white py-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="font-light text-zinc-200">
                    You’re registered for early access.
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
                    placeholder="you@domain.com"
                    aria-label="Email for merchandise early access"
                    className="flex-1 bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Early Access
                  </button>
                </form>
              )}
              {error && <p className="text-xs text-zinc-300">{error}</p>}

              {/* Expandable Capsule Specs Accordion */}
              <div className="pt-4 border-t border-[#27272A]">
                <button
                  type="button"
                  onClick={() => setSpecsOpen((prev) => !prev)}
                  aria-expanded={specsOpen}
                  className="w-full flex items-center justify-between text-xs font-light text-zinc-400 hover:text-white transition-colors py-1 cursor-pointer"
                >
                  <span>Capsule Lineup ({CAPSULE_SPECS.length} Pieces)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      specsOpen ? 'rotate-180 text-white' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {specsOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 divide-y divide-[#1E1E22]">
                        {CAPSULE_SPECS.map((entry) => (
                          <div
                            key={entry.item}
                            className="py-2.5 flex items-center justify-between gap-4 text-xs"
                          >
                            <span className="font-semibold text-white">{entry.item}</span>
                            <span className="font-light text-zinc-400 text-right">
                              {entry.detail}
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
