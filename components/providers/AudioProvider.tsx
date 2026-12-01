'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DISCOGRAPHY, type TrackItem } from '@/lib/catalog';
import { studioAudioEngine } from '@/lib/audioEngine';

interface AudioContextValue {
  currentTrack: TrackItem | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playTrack: (track: TrackItem) => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  closePlayer: () => void;
  getFrequencyData: (target: Uint8Array<ArrayBuffer>) => boolean;
}

const AudioPlayerContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(0.78);
  const [isMuted, setIsMuted] = useState(false);

  const playTrackByIndex = useCallback((index: number) => {
    const safeIndex = ((index % DISCOGRAPHY.length) + DISCOGRAPHY.length) % DISCOGRAPHY.length;
    const next = DISCOGRAPHY[safeIndex];
    setCurrentTrack(next);
    setCurrentTime(0);
    setIsPlaying(true);
    studioAudioEngine.play(next.synth, next.previewSeconds, 0, () => {
      setIsPlaying(false);
      setCurrentTime(0);
    });
  }, []);

  const playTrack = useCallback(
    (track: TrackItem) => {
      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          studioAudioEngine.pause();
          setIsPlaying(false);
        } else {
          studioAudioEngine.resume();
          setIsPlaying(true);
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setIsPlaying(true);
      studioAudioEngine.play(track.synth, track.previewSeconds, 0, () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });
    },
    [currentTrack, isPlaying]
  );

  const togglePlay = useCallback(() => {
    if (!currentTrack) {
      playTrackByIndex(0);
      return;
    }
    if (isPlaying) {
      studioAudioEngine.pause();
      setIsPlaying(false);
    } else {
      studioAudioEngine.resume();
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, playTrackByIndex]);

  const seek = useCallback((seconds: number) => {
    studioAudioEngine.seek(seconds);
    setCurrentTime(seconds);
  }, []);

  const nextTrack = useCallback(() => {
    if (!currentTrack) {
      playTrackByIndex(0);
      return;
    }
    const idx = DISCOGRAPHY.findIndex((t) => t.id === currentTrack.id);
    playTrackByIndex(idx + 1);
  }, [currentTrack, playTrackByIndex]);

  const prevTrack = useCallback(() => {
    if (!currentTrack) {
      playTrackByIndex(0);
      return;
    }
    const idx = DISCOGRAPHY.findIndex((t) => t.id === currentTrack.id);
    playTrackByIndex(idx - 1);
  }, [currentTrack, playTrackByIndex]);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    studioAudioEngine.setMuted(clamped === 0);
    studioAudioEngine.setVolume(clamped);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      studioAudioEngine.setMuted(next);
      return next;
    });
  }, []);

  const closePlayer = useCallback(() => {
    studioAudioEngine.stop();
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
  }, []);

  const getFrequencyData = useCallback((target: Uint8Array<ArrayBuffer>) => {
    return studioAudioEngine.getFrequencyData(target);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime(studioAudioEngine.getCurrentTime());
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      studioAudioEngine.stop();
    };
  }, []);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration: currentTrack?.previewSeconds ?? 45,
        volume,
        isMuted,
        playTrack,
        togglePlay,
        seek,
        nextTrack,
        prevTrack,
        setVolume,
        toggleMute,
        closePlayer,
        getFrequencyData,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer(): AudioContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used inside AudioProvider');
  }
  return ctx;
}
