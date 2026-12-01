'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Play, Pause, Search, RotateCcw, Disc3 } from 'lucide-react';
import albumHorizonCover from '@/src/assets/images/album_horizon_cover_1796115765172.jpg';
import {
  DISCOGRAPHY,
  TRACK_GENRES,
  TRACK_MOODS,
  type TrackGenre,
  type TrackMood,
  type TrackItem,
} from '@/lib/catalog';
import { useAudioPlayer } from '@/components/providers/AudioProvider';

function RealtimeVisualizerCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { getFrequencyData } = useAudioPlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const buffer = new Uint8Array(new ArrayBuffer(64));
    let rafId = 0;
    let idlePhase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const barCount = 36;
      const gap = 4;
      const barWidth = (width - gap * (barCount - 1)) / barCount;

      const hasLiveSignal = active && getFrequencyData(buffer);
      idlePhase += 0.035;

      for (let i = 0; i < barCount; i++) {
        let normalized = 0.08;
        if (hasLiveSignal) {
          const sample = buffer[i % 48] / 255;
          normalized = Math.max(0.08, Math.pow(sample, 1.15));
        } else {
          normalized = 0.1 + Math.abs(Math.sin(idlePhase + i * 0.28)) * 0.16;
        }

        const barHeight = Math.max(4, normalized * (height - 8));
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        ctx.fillStyle = hasLiveSignal
          ? `rgba(255, 255, 255, ${0.4 + normalized * 0.6})`
          : 'rgba(161, 161, 170, 0.28)';
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, getFrequencyData]);

  return (
    <canvas
      ref={canvasRef}
      width={460}
      height={84}
      aria-label="Real-time audio frequency spectrum visualizer"
      className="w-full h-[72px] block"
    />
  );
}

function TrackArtworkTile({ track, isActive }: { track: TrackItem; isActive: boolean }) {
  if (track.artworkVariant === 'horizon-photo') {
    return (
      <div className="relative w-14 h-14 shrink-0 overflow-hidden border border-[#27272A] bg-[#050505]">
        <Image
          src={albumHorizonCover}
          alt={track.title}
          fill
          referrerPolicy="no-referrer"
          className="object-cover grayscale"
          sizes="56px"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-14 h-14 shrink-0 border flex flex-col items-center justify-center overflow-hidden transition-colors ${
        isActive
          ? 'bg-white text-[#050505] border-white'
          : 'bg-[#0A0A0C] text-white border-[#27272A]'
      }`}
    >
      {track.artworkVariant === 'radial-wave' && (
        <div
          className={`absolute inset-1.5 rounded-full border ${
            isActive ? 'border-[#050505]/25' : 'border-white/15'
          }`}
        />
      )}
      {track.artworkVariant === 'obsidian-slash' && (
        <div
          className={`absolute inset-0 rotate-45 translate-y-4 border-t ${
            isActive ? 'border-[#050505]/30' : 'border-white/20'
          }`}
        />
      )}
      {track.artworkVariant === 'prism-lines' && (
        <div
          className={`absolute inset-x-2 top-2 bottom-2 border-y ${
            isActive ? 'border-[#050505]/25' : 'border-white/15'
          }`}
        />
      )}
      <span className="relative text-[10px] font-bold tracking-wider tabular-nums">
        {track.catalogNumber}
      </span>
    </div>
  );
}

export function DiscographySection() {
  const [selectedGenre, setSelectedGenre] = useState<'All' | TrackGenre>('All');
  const [selectedMood, setSelectedMood] = useState<'All' | TrackMood>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { currentTrack, isPlaying, playTrack } = useAudioPlayer();
  const spotlightTrack = currentTrack ?? DISCOGRAPHY[0];
  const isSpotlightPlaying = isPlaying && currentTrack?.id === spotlightTrack.id;

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOGRAPHY.filter((track) => {
      if (selectedGenre !== 'All' && track.genre !== selectedGenre) return false;
      if (selectedMood !== 'All' && track.mood !== selectedMood) return false;
      if (q) {
        const haystack =
          `${track.title} ${track.subtitle} ${track.genre} ${track.mood} ${track.musicalKey} ${track.catalogNumber}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [selectedGenre, selectedMood, searchQuery]);

  const hasFilters = selectedGenre !== 'All' || selectedMood !== 'All' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedGenre('All');
    setSelectedMood('All');
    setSearchQuery('');
  };

  return (
    <section id="music" className="py-24 lg:py-32 bg-[#050505] border-b border-[#27272A]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-14">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              01. Discography &amp; Music Library
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              Interactive studio catalog &amp; real-time previews.
            </h2>
          </div>
          <p className="text-sm font-light text-zinc-400 max-w-md leading-relaxed">
            Filter Progressive House and Big Room releases by genre or mood. Select any record for
            instant Web Audio studio playback with live frequency analysis.
          </p>
        </div>

        {/* Flagship Now-Playing / Featured Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#27272A] bg-[#0F0F11]">
          <div className="lg:col-span-4 relative min-h-[280px] border-b lg:border-b-0 lg:border-r border-[#27272A] overflow-hidden bg-[#050505]">
            <Image
              src={albumHorizonCover}
              alt="Horizon Pulse cover art"
              fill
              referrerPolicy="no-referrer"
              className="object-cover grayscale"
              sizes="(max-width: 1024px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
              <span className="font-bold tracking-wide text-white tabular-nums">
                {spotlightTrack.catalogNumber}
              </span>
              <span className="font-light text-zinc-300">{spotlightTrack.year} Release</span>
            </div>
          </div>

          <div className="lg:col-span-8 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-light text-zinc-400">
                  <span>{spotlightTrack.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlightTrack.mood}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{spotlightTrack.bpm} BPM</span>
                  <span aria-hidden="true">·</span>
                  <span>Key {spotlightTrack.musicalKey}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {spotlightTrack.title}
                </h3>
                <p className="text-sm font-light text-zinc-400">{spotlightTrack.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => playTrack(spotlightTrack)}
                className="inline-flex items-center justify-center gap-2.5 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                {isSpotlightPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    Pause Preview
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Stream Preview
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#27272A]">
              <div className="flex items-center justify-between text-xs font-light text-zinc-500">
                <span className="inline-flex items-center gap-2">
                  <Disc3
                    className={`w-3.5 h-3.5 ${
                      isSpotlightPlaying ? 'animate-spin text-white' : 'text-zinc-500'
                    }`}
                  />
                  {isSpotlightPlaying
                    ? 'Live Web Audio Preview Active'
                    : 'Press play for instant 45s studio preview'}
                </span>
                <span className="tabular-nums text-zinc-400">
                  Full Track {spotlightTrack.durationLabel}
                </span>
              </div>
              <RealtimeVisualizerCanvas active={isPlaying} />
            </div>
          </div>
        </div>

        {/* Filter Controls Toolbar */}
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Genre Segmented Tabs */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by genre">
              {TRACK_GENRES.map((genre) => {
                const active = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-white text-[#050505] border-white font-bold'
                        : 'bg-[#0F0F11] text-zinc-400 border-[#27272A] font-light hover:text-white hover:border-zinc-500'
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search track, key, catalog..."
                aria-label="Search discography"
                className="w-full bg-[#0F0F11] border border-[#27272A] pl-10 pr-4 py-2 text-xs font-light text-white placeholder:text-zinc-500 focus:outline-none focus:border-white transition-colors"
              />
            </div>
          </div>

          {/* Mood Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#18181B]">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by mood">
              <span className="text-xs font-light text-zinc-500 mr-1">Mood:</span>
              {TRACK_MOODS.map((mood) => {
                const active = selectedMood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setSelectedMood(mood)}
                    className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white font-semibold underline underline-offset-4'
                        : 'text-zinc-500 font-light hover:text-zinc-200'
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4 text-xs font-light text-zinc-500 tabular-nums">
              <span>
                Showing {filteredTracks.length} of {DISCOGRAPHY.length} releases
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-white hover:text-zinc-300 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filterable Tracklist */}
        {filteredTracks.length === 0 ? (
          <div className="border border-[#27272A] bg-[#0F0F11] p-12 text-center space-y-4">
            <p className="text-base font-semibold text-white">No tracks match your filters</p>
            <p className="text-sm font-light text-zinc-400">
              Try clearing your genre, mood, or search terms to browse the full catalog.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-white text-[#050505] px-5 py-2.5 text-xs font-bold"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="border-t border-[#27272A] divide-y divide-[#27272A]">
            {filteredTracks.map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              const playingThis = isCurrent && isPlaying;

              return (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                  className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 px-4 transition-colors duration-150 ${
                    isCurrent ? 'bg-[#121216]' : 'hover:bg-[#0C0C0F]'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => playTrack(track)}
                      aria-label={playingThis ? `Pause ${track.title}` : `Play ${track.title}`}
                      className={`w-11 h-11 shrink-0 flex items-center justify-center border transition-colors ${
                        playingThis
                          ? 'bg-white text-[#050505] border-white'
                          : 'border-[#27272A] text-white group-hover:border-white group-hover:bg-white group-hover:text-[#050505]'
                      }`}
                    >
                      {playingThis ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <TrackArtworkTile track={track} isActive={isCurrent} />

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-base font-bold tracking-tight text-white truncate">
                          {track.title}
                        </h4>
                        {playingThis && (
                          <span className="text-[11px] font-semibold text-white shrink-0">
                            Playing
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-light text-zinc-400">
                        <span>{track.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{track.genre}</span>
                        <span aria-hidden="true">·</span>
                        <span>{track.mood}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 pl-15 sm:pl-0 shrink-0 text-xs">
                    <div className="flex items-center gap-3 text-zinc-400 font-light tabular-nums">
                      <span>{track.bpm} BPM</span>
                      <span aria-hidden="true">/</span>
                      <span>{track.musicalKey}</span>
                      <span aria-hidden="true">/</span>
                      <span>{track.year}</span>
                    </div>
                    <span className="font-semibold text-zinc-200 tabular-nums w-12 text-right">
                      {track.durationLabel}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
