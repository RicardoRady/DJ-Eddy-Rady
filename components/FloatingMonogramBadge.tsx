'use client';

import React from 'react';
import Image from 'next/image';

export function FloatingMonogramBadge() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="DJ Eddy Rady — Back to top"
      title="Back to top"
      className="fixed bottom-5 left-5 z-50 w-11 h-11 bg-[#0F0F11]/95 backdrop-blur-md border border-[#27272A] hover:border-white flex items-center justify-center shadow-2xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <Image
        src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
        alt="DJ Eddy Rady ER Icon"
        width={28}
        height={25}
        referrerPolicy="no-referrer"
        className="w-7 h-auto brightness-0 invert select-none"
      />
    </button>
  );
}
