'use client';

import type { SynthRecipe } from './catalog';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * High-fidelity browser-native Web Audio API studio preview engine.
 * Synthesizes authentic Progressive House & Big Room grooves (punchy 4x4 kick,
 * offbeat crisp hats, snare/clap, sidechained supersaw chords, sub-bass, and
 * melodic arpeggiated leads) routed through a real-time AnalyserNode.
 */
class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private currentRecipe: SynthRecipe | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;
  private schedulerTimer: number | null = null;
  private startPerfTime = 0;
  private offsetSeconds = 0;
  private previewDuration = 45;
  private volume = 0.78;
  private muted = false;
  private onEndedCallback: (() => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      compressor.knee.setValueAtTime(16, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.16, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Build white noise buffer once for crisp claps & hi-hats
      const length = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getDestination(): AudioNode {
    // Master gain receives all voices via analyser chain
    this.ensureContext();
    return this.masterGain!;
  }

  private triggerKick(time: number, style: SynthRecipe['style']) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const startFreq = style === 'bigroom' ? 165 : 145;
    const endFreq = style === 'bigroom' ? 42 : 48;
    const decay = style === 'bigroom' ? 0.34 : 0.24;

    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.055);
    osc.frequency.exponentialRampToValueAtTime(34, time + decay);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(style === 'bigroom' ? 0.65 : 0.52, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    osc.connect(gain);
    gain.connect(this.getDestination());

    osc.start(time);
    osc.stop(time + decay + 0.02);
  }

  private triggerHat(time: number, open: boolean) {
    if (!this.noiseBuffer || !this.ctx) return;
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(open ? 6800 : 8800, time);

    const gain = ctx.createGain();
    const dur = open ? 0.14 : 0.045;
    gain.gain.setValueAtTime(open ? 0.095 : 0.055, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.getDestination());

    source.start(time);
    source.stop(time + dur + 0.01);
  }

  private triggerClap(time: number) {
    if (!this.noiseBuffer || !this.ctx) return;
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, time);
    filter.Q.setValueAtTime(1.1, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.18, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.getDestination());

    source.start(time);
    source.stop(time + 0.16);
  }

  private triggerSupersawChord(
    time: number,
    notes: number[],
    duration: number,
    cutoff: number,
    isAccent: boolean
  ) {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * (isAccent ? 1.25 : 0.85), time);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.48, time + duration);
    filter.Q.setValueAtTime(1.8, time);

    const env = ctx.createGain();
    // Sidechain pumping shape
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(isAccent ? 0.11 : 0.08, time + 0.035);
    env.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(env);
    env.connect(this.getDestination());

    for (const midi of notes) {
      const freq = midiToFreq(midi);
      for (const detune of [-9, 9]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detune, time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + duration + 0.02);
      }
    }
  }

  private triggerBass(time: number, midi: number, duration: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.frequency.exponentialRampToValueAtTime(140, time + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.22, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getDestination());

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private triggerLeadPluck(time: number, midi: number, stepDur: number, style: SynthRecipe['style']) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = style === 'melodic' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'bigroom' ? 4200 : 2800, time);
    filter.frequency.exponentialRampToValueAtTime(600, time + stepDur * 1.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(style === 'bigroom' ? 0.14 : 0.11, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + stepDur * 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getDestination());

    osc.start(time);
    osc.stop(time + stepDur * 1.6);
  }

  private scheduleStep(step: number, time: number, recipe: SynthRecipe) {
    const secondsPerBeat = 60 / recipe.bpm;
    const stepDur = secondsPerBeat / 4; // 16th note
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16) % recipe.chords.length;

    // 4-on-the-floor kick
    if (stepInBar % 4 === 0) {
      this.triggerKick(time, recipe.style);
    }

    // Crisp offbeat open hat & 16th ghost hats
    if (stepInBar % 4 === 2) {
      this.triggerHat(time, true);
    } else if (stepInBar % 2 === 1) {
      this.triggerHat(time, false);
    }

    // Snare/clap on beats 2 and 4
    if (stepInBar === 4 || stepInBar === 12) {
      this.triggerClap(time);
    }

    // Pumping Progressive House / Big Room chords (syncopated rhythm)
    const chord = recipe.chords[barIndex];
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
      const chordLen = stepInBar === 6 ? stepDur * 4.5 : stepDur * 3.4;
      this.triggerSupersawChord(time, chord, chordLen, recipe.filterCutoff, stepInBar === 0);
    }

    // Rolling sidechained bassline on offbeats
    const bassNote = recipe.bass[barIndex];
    if (stepInBar === 2 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
      this.triggerBass(time, bassNote, stepDur * 1.6);
    }

    // Euphoric melodic lead / arpeggio
    const arpNote = recipe.arp[step % recipe.arp.length];
    if (stepInBar % 2 === 0 || (recipe.style === 'bigroom' && stepInBar % 4 === 3)) {
      this.triggerLeadPluck(time, arpNote, stepDur, recipe.style);
    }
  }

  private runScheduler() {
    if (!this.isPlaying || !this.ctx || !this.currentRecipe) return;
    const recipe = this.currentRecipe;
    const stepDur = 60 / recipe.bpm / 4;

    const elapsed = this.getCurrentTime();
    if (elapsed >= this.previewDuration) {
      this.pause();
      this.offsetSeconds = 0;
      this.onEndedCallback?.();
      return;
    }

    while (this.nextStepTime < this.ctx.currentTime + 0.12) {
      this.scheduleStep(this.stepIndex, this.nextStepTime, recipe);
      this.nextStepTime += stepDur;
      this.stepIndex++;
    }
  }

  play(recipe: SynthRecipe, previewDuration = 45, startAtSeconds = 0, onEnded?: () => void) {
    const ctx = this.ensureContext();
    this.stopScheduler();
    this.currentRecipe = recipe;
    this.previewDuration = previewDuration;
    this.offsetSeconds = Math.max(0, Math.min(startAtSeconds, previewDuration));
    this.onEndedCallback = onEnded ?? null;

    const stepDur = 60 / recipe.bpm / 4;
    this.stepIndex = Math.floor(this.offsetSeconds / stepDur);
    this.nextStepTime = ctx.currentTime + 0.04;
    this.startPerfTime = performance.now();
    this.isPlaying = true;

    this.schedulerTimer = window.setInterval(() => this.runScheduler(), 25);
  }

  pause() {
    if (!this.isPlaying) return;
    this.offsetSeconds = this.getCurrentTime();
    this.isPlaying = false;
    this.stopScheduler();
  }

  resume() {
    if (this.isPlaying || !this.currentRecipe) return;
    this.play(
      this.currentRecipe,
      this.previewDuration,
      this.offsetSeconds,
      this.onEndedCallback ?? undefined
    );
  }

  seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.previewDuration));
    this.offsetSeconds = clamped;
    if (this.isPlaying && this.currentRecipe) {
      this.play(
        this.currentRecipe,
        this.previewDuration,
        clamped,
        this.onEndedCallback ?? undefined
      );
    }
  }

  stop() {
    this.isPlaying = false;
    this.offsetSeconds = 0;
    this.stopScheduler();
  }

  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  getCurrentTime(): number {
    if (!this.isPlaying) return this.offsetSeconds;
    const elapsed = (performance.now() - this.startPerfTime) / 1000;
    return Math.min(this.previewDuration, this.offsetSeconds + elapsed);
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) {
      target.fill(0);
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }
}

export const studioAudioEngine = new StudioAudioEngine();
