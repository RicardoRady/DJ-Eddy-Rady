'use client';

import React from 'react';
import Image from 'next/image';
import { Lock } from 'lucide-react';
import type { PageId } from '@/components/Navbar';

const FOOTER_LINKS: Array<{ id: PageId; label: string; locked?: boolean }> = [
  { id: 'home', label: 'Home' },
  { id: 'music', label: 'Music', locked: true },
  { id: 'events', label: 'Events' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'merch', label: 'Merch', locked: true },
  { id: 'booking', label: 'Booking' },
];

export function Footer({
  activePage,
  onNavigate,
}: {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}) {
  return (
    <footer className="border-t border-[#27272A] bg-[#050505] py-12">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="DJ Eddy Rady Home"
            className="w-fit cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Image
              src="/assets/aistudio/DJ_Eddy_Rady_Logo-01_daecdc41.svg"
              alt="DJ Eddy Rady"
              width={150}
              height={38}
              priority
              referrerPolicy="no-referrer"
              className="h-8 w-auto brightness-0 invert"
            />
          </button>

          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-xs">
            {FOOTER_LINKS.map((link) => {
              const isActive = !link.locked && activePage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  aria-haspopup={link.locked ? 'dialog' : undefined}
                  className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-zinc-500 font-light hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.locked && <Lock className="w-3 h-3 text-zinc-600" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-[#18181B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-light text-zinc-500">
          <p>© {new Date().getFullYear()} DJ Eddy Rady. All rights reserved.</p>
          <p>Amsterdam · Worldwide Bookings</p>
        </div>
      </div>
    </footer>
  );
}
