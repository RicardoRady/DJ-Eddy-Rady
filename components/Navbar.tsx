'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ArrowUpRight, Lock } from 'lucide-react';

export type PageId = 'home' | 'music' | 'events' | 'gallery' | 'merch' | 'booking';

const NAV_ITEMS: Array<{ id: PageId; label: string; locked?: boolean }> = [
  { id: 'home', label: 'Home' },
  { id: 'music', label: 'Music', locked: true },
  { id: 'events', label: 'Events' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'merch', label: 'Merch', locked: true },
];

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#050505]/85 backdrop-blur-md border-b border-[#27272A]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Landscape Logo 01 */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-label="DJ Eddy Rady Home"
          className="flex items-center shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
        >
          <Image
            src="/assets/aistudio/DJ_Eddy_Rady_Logo-01_daecdc41.svg"
            alt="DJ Eddy Rady"
            width={156}
            height={39}
            priority
            referrerPolicy="no-referrer"
            className="h-8 sm:h-9 w-auto brightness-0 invert select-none"
          />
        </button>

        {/* Zone 2: 5 View-Switching Categories with Active Indicator */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm tracking-wide"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !item.locked && activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-haspopup={item.locked ? 'dialog' : undefined}
                title={item.locked ? `${item.label} — Coming Soon` : undefined}
                className={`group relative py-2 inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isActive
                    ? 'text-white font-semibold'
                    : item.locked
                    ? 'text-zinc-500 font-light hover:text-zinc-200'
                    : 'text-zinc-400 font-light hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.locked && (
                  <Lock
                    className="w-3 h-3 text-zinc-600 group-hover:text-zinc-300 transition-colors"
                    aria-hidden="true"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-white"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('booking')}
            aria-current={activePage === 'booking' ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] ${
              activePage === 'booking'
                ? 'bg-zinc-200 text-[#050505]'
                : 'bg-white text-[#050505] hover:bg-zinc-200'
            }`}
          >
            Book Now
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-[#27272A] text-white hover:bg-[#16161A] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-[#050505]/98 backdrop-blur-md border-b border-[#27272A] px-6 py-6 space-y-4"
          >
            <nav className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = !item.locked && activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-haspopup={item.locked ? 'dialog' : undefined}
                    className={`text-left text-base py-3 border-b border-[#18181B] flex items-center justify-between ${
                      isActive
                        ? 'text-white font-bold'
                        : item.locked
                        ? 'text-zinc-500 font-light hover:text-zinc-200'
                        : 'text-zinc-400 font-light hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.label}
                      {item.locked && <Lock className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />}
                    </span>
                    {isActive && <span className="w-4 h-[1.5px] bg-white" />}
                    {item.locked && (
                      <span className="text-xs font-light text-zinc-600">Locked</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={() => handleSelect('booking')}
              className="inline-flex items-center justify-center gap-2 w-full bg-white text-[#050505] px-5 py-3 text-xs font-bold tracking-wide"
            >
              Book Now
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
