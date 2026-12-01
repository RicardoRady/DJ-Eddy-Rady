'use client';

import React from 'react';
import Image from 'next/image';
import { useAudioPlayer } from '@/components/providers/AudioProvider';

export function Footer() {
  const { currentTrack } = useAudioPlayer();

  return (
    <footer
      className={`border-t border-[#27272A] bg-[#050505] pt-16 ${
        currentTrack ? 'pb-28' : 'pb-14'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <Image
              src="/assets/aistudio/DJ_Eddy_Rady_Logo-01_daecdc41.svg"
              alt="DJ Eddy Rady Official Wordmark"
              width={180}
              height={46}
              referrerPolicy="no-referrer"
              className="h-9 w-auto brightness-0 invert"
            />
            <p className="text-xs font-light text-zinc-400 max-w-sm leading-relaxed">
              Progressive House &amp; Big Room artist portfolio, worldwide tour routing, official
              monochrome capsule, and member backstage community.
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-6 text-xs font-light text-zinc-400"
          >
            <a href="#music" className="hover:text-white transition-colors">
              Discography
            </a>
            <a href="#tour" className="hover:text-white transition-colors">
              Tour Calendar
            </a>
            <a href="#booking" className="hover:text-white transition-colors">
              Promoter Booking
            </a>
            <a href="#gallery" className="hover:text-white transition-colors">
              Live Gallery
            </a>
            <a href="#merch" className="hover:text-white transition-colors">
              Merch Shop
            </a>
            <a href="#forum" className="hover:text-white transition-colors">
              Fan Forum
            </a>
          </nav>
        </div>

        <div className="pt-8 border-t border-[#18181B] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-light text-zinc-500">
          <p>© {new Date().getFullYear()} DJ Eddy Rady. All rights reserved.</p>
          <p>Management &amp; Global Bookings · Amsterdam</p>
        </div>
      </div>
    </footer>
  );
}
