'use client';

import React, { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Navbar, type PageId } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { EventsView } from '@/components/EventsView';
import { GallerySection } from '@/components/GallerySection';
import { BookingView, type BookingPrefill } from '@/components/BookingView';
import { ComingSoonModal, type LockedCategory } from '@/components/ComingSoonModal';
import { SplashLoader } from '@/components/SplashLoader';
import { Footer } from '@/components/Footer';
import { FloatingMonogramBadge } from '@/components/FloatingMonogramBadge';
import { LiveToast } from '@/components/LiveToast';

export function PortfolioShell() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [lockedCategory, setLockedCategory] = useState<LockedCategory | null>(null);

  const navigate = useCallback((page: PageId, prefill?: BookingPrefill) => {
    if (page === 'music' || page === 'merch') {
      setLockedCategory(page);
      return;
    }
    if (prefill) {
      setBookingPrefill(prefill);
    }
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col overflow-x-clip">
      <SplashLoader />
      <Navbar activePage={activePage} onNavigate={navigate} />

      <main className="flex-1 pt-[72px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {activePage === 'home' && <HeroSection onNavigate={navigate} />}
            {activePage === 'events' && (
              <EventsView
                onBookDate={(prefill) => navigate('booking', prefill)}
              />
            )}
            {activePage === 'gallery' && <GallerySection />}
            {activePage === 'booking' && (
              <BookingView
                prefill={bookingPrefill}
                onClearPrefill={() => setBookingPrefill(null)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer activePage={activePage} onNavigate={navigate} />
      <FloatingMonogramBadge />
      <LiveToast />
      <ComingSoonModal
        category={lockedCategory}
        onClose={() => setLockedCategory(null)}
      />
    </div>
  );
}
