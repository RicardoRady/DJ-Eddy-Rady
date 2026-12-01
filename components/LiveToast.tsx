'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell } from 'lucide-react';
import { useFirebase } from '@/components/providers/FirebaseProvider';
import { useAudioPlayer } from '@/components/providers/AudioProvider';

export function LiveToast() {
  const { toast, dismissToast } = useFirebase();
  const { currentTrack } = useAudioPlayer();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className={`fixed right-5 z-[55] max-w-sm w-[calc(100vw-2.5rem)] bg-[#0F0F11] border border-white/30 p-4 shadow-2xl flex items-start justify-between gap-3 ${
            currentTrack ? 'bottom-20' : 'bottom-6'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <Bell className="w-4 h-4 text-white shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-white truncate">{toast.title}</p>
              <p className="text-xs font-light text-zinc-400 leading-relaxed break-words">
                {toast.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-zinc-500 hover:text-white transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
