'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SplashLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const durationMs = prefersReduced ? 150 : 950;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: EASE_OUT } }}
          role="status"
          aria-live="polite"
          aria-label="Loading DJ Eddy Rady"
          className="fixed inset-0 z-[120] bg-[#050505] flex flex-col items-center justify-center px-6 select-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.3, ease: EASE_OUT } }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="flex flex-col items-center gap-7"
          >
            <Image
              src="/assets/aistudio/DJ_Eddy_Rady_Logo-01_daecdc41.svg"
              alt="DJ Eddy Rady"
              width={260}
              height={66}
              priority
              referrerPolicy="no-referrer"
              className="h-12 sm:h-16 w-auto brightness-0 invert"
            />

            <div className="w-40 sm:w-48 h-[1.5px] bg-[#27272A] overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: EASE_OUT }}
                className="h-full w-full bg-white origin-left"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
