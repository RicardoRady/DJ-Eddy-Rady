'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '@/components/providers/AudioProvider';

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PersistentAudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    seek,
    nextTrack,
    prevTrack,
    setVolume,
    toggleMute,
    closePlayer,
  } = useAudioPlayer();

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ y: 88, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 88, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          role="region"
          aria-label="Audio Preview Player"
          className="fixed bottom-0 inset-x-0 z-50 bg-[#08080A]/96 backdrop-blur-md border-t border-[#27272A]"
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 h-[68px] flex items-center justify-between gap-4">
            {/* Track Identity */}
            <div className="min-w-0 w-40 sm:w-56 shrink-0">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                {currentTrack.title}
              </p>
              <p className="text-[11px] font-light text-zinc-400 truncate">
                {currentTrack.genre} · {currentTrack.bpm} BPM
              </p>
            </div>

            {/* Playback & Scrub Timeline */}
            <div className="flex-1 flex items-center justify-center gap-3 sm:gap-5 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Previous track"
                  className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause track' : 'Play track'}
                  className="w-9 h-9 bg-white text-[#050505] flex items-center justify-center hover:bg-zinc-200 transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="hidden md:flex items-center gap-3 flex-1 max-w-md">
                <span className="text-[11px] font-light text-zinc-400 tabular-nums w-8 text-right">
                  {formatSeconds(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.5}
                  value={currentTime}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Seek audio preview"
                  className="flex-1 h-1 accent-white bg-zinc-800 cursor-pointer"
                />
                <span className="text-[11px] font-light text-zinc-500 tabular-nums w-8">
                  {formatSeconds(duration)}
                </span>
              </div>
            </div>

            {/* Volume & Dismiss */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Adjust playback volume"
                  className="w-20 h-1 accent-white bg-zinc-800 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={closePlayer}
                aria-label="Close audio player"
                className="w-8 h-8 border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
