/**
 * Trình phát âm thanh đa âm (Polyphonic Web Audio Synthesizer) cho toàn bộ danh sách nhạc Giáng Sinh.
 * Đảm bảo phát mượt mà mọi bài hát có sẵn trong playlist mà không bị phụ thuộc bản quyền nhúng YouTube.
 */

interface NoteStep {
  melody?: number;
  chord?: number[];
  bass?: number;
  beats: number;
  sleigh?: boolean;
}

interface SongArrangement {
  bpm: number;
  wave: OscillatorType;
  steps: NoteStep[];
}

const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

const ARRANGEMENTS: Record<string, SongArrangement> = {
  'jingle-bell-rock': {
    bpm: 118,
    wave: 'triangle',
    steps: [
      { melody: N.E5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 0.5, sleigh: true },
      { melody: N.E5, beats: 0.5 },
      { melody: N.E5, beats: 1.0, sleigh: true },
      { melody: N.D5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.D5, beats: 1.0, sleigh: true },
      { melody: N.B4, chord: [N.E3, N.G3, N.B3], bass: N.E3, beats: 0.5 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.B4, beats: 1.0, sleigh: true },
      { melody: N.A4, chord: [N.A3, N.C4, N.E4], bass: N.A3, beats: 1.5 },
      { melody: N.G4, beats: 0.5 },
      { melody: N.A4, chord: [N.F3, N.A3, N.C4], bass: N.F3, beats: 0.5, sleigh: true },
      { melody: N.B4, beats: 0.5 },
      { melody: N.D5, beats: 1.0 },
      { melody: N.B4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5, sleigh: true },
      { melody: N.A4, beats: 0.5 },
      { melody: N.G4, beats: 1.0 },
      { melody: N.E4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 2.0, sleigh: true },
    ],
  },
  'all-i-want-for-christmas': {
    bpm: 150,
    wave: 'sine',
    steps: [
      { melody: N.G4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5, sleigh: true },
      { melody: N.B4, beats: 0.5 },
      { melody: N.D5, beats: 0.5, sleigh: true },
      { melody: N.Fs5, beats: 0.5 },
      { melody: N.G5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 1.0, sleigh: true },
      { melody: N.Fs5, beats: 0.5 },
      { melody: N.E5, beats: 0.5 },
      { melody: N.D5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5, sleigh: true },
      { melody: N.B4, beats: 0.5 },
      { melody: N.D5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 1.0, sleigh: true },
      { melody: N.C5, beats: 0.5 },
      { melody: N.B4, beats: 0.5 },
      { melody: N.A4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 1.5, sleigh: true },
      { melody: N.G4, beats: 0.5 },
    ],
  },
  'last-christmas': {
    bpm: 108,
    wave: 'sine',
    steps: [
      { melody: N.E5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5, sleigh: true },
      { melody: N.E5, beats: 0.5 },
      { melody: N.D5, beats: 1.0, sleigh: true },
      { melody: N.A4, chord: [N.A3, N.C4, N.E4], bass: N.A3, beats: 1.0 },
      { melody: N.E5, beats: 0.5, sleigh: true },
      { melody: N.E5, beats: 0.5 },
      { melody: N.Fs5, beats: 0.5 },
      { melody: N.D5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 1.5, sleigh: true },
      { melody: N.B4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5 },
      { melody: N.D5, beats: 0.5, sleigh: true },
      { melody: N.D5, beats: 0.5 },
      { melody: N.E5, beats: 0.5 },
      { melody: N.B4, beats: 1.5, sleigh: true },
      { melody: N.A4, beats: 1.0 },
    ],
  },
  'feliz-navidad': {
    bpm: 146,
    wave: 'triangle',
    steps: [
      { melody: N.G4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5, sleigh: true },
      { melody: N.C5, beats: 0.5 },
      { melody: N.B4, beats: 0.5, sleigh: true },
      { melody: N.C5, beats: 0.5 },
      { melody: N.A4, chord: [N.F3, N.A3, N.C4], bass: N.F3, beats: 2.0, sleigh: true },
      { melody: N.F4, chord: [N.D4, N.F4, N.A4], bass: N.D3, beats: 0.5 },
      { melody: N.D5, beats: 0.5, sleigh: true },
      { melody: N.C5, beats: 0.5 },
      { melody: N.B4, beats: 0.5 },
      { melody: N.G4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 2.0, sleigh: true },
    ],
  },
  'santa-tell-me': {
    bpm: 132,
    wave: 'sine',
    steps: [
      { melody: N.G4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5, sleigh: true },
      { melody: N.G4, beats: 0.5 },
      { melody: N.E5, beats: 1.0, sleigh: true },
      { melody: N.D5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 0.75 },
      { melody: N.C5, beats: 0.75 },
      { melody: N.B4, beats: 0.5, sleigh: true },
      { melody: N.A4, chord: [N.E3, N.G3, N.B3], bass: N.E3, beats: 1.0 },
      { melody: N.G4, beats: 1.0, sleigh: true },
      { melody: N.B4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 0.75 },
      { melody: N.A4, beats: 0.75 },
      { melody: N.G4, beats: 1.5, sleigh: true },
    ],
  },
  'let-it-snow': {
    bpm: 120,
    wave: 'triangle',
    steps: [
      { melody: N.C5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 0.75, sleigh: true },
      { melody: N.C5, beats: 0.25 },
      { melody: N.Bb4, beats: 0.75 },
      { melody: N.A4, chord: [N.F3, N.A3, N.C4], bass: N.F3, beats: 0.75, sleigh: true },
      { melody: N.G4, beats: 0.75 },
      { melody: N.F4, beats: 0.75 },
      { melody: N.E4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5, sleigh: true },
      { melody: N.G4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.75 },
      { melody: N.A4, beats: 0.75 },
      { melody: N.G4, beats: 1.5, sleigh: true },
    ],
  },
  'its-beginning-to-look-like-christmas': {
    bpm: 112,
    wave: 'sine',
    steps: [
      { melody: N.G4, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 0.5 },
      { melody: N.G4, beats: 0.5 },
      { melody: N.C5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 0.5, sleigh: true },
      { melody: N.B4, beats: 0.5 },
      { melody: N.C5, beats: 0.5 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.E5, chord: [N.A3, N.C4, N.E4], bass: N.A3, beats: 1.5, sleigh: true },
      { melody: N.C5, beats: 0.5 },
      { melody: N.A4, chord: [N.F3, N.A3, N.C4], bass: N.F3, beats: 1.0 },
      { melody: N.D5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 1.0, sleigh: true },
      { melody: N.C5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5 },
    ],
  },
  'we-wish-you-a-merry-christmas': {
    bpm: 136,
    wave: 'triangle',
    steps: [
      { melody: N.D5, beats: 1.0 },
      { melody: N.G5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 1.0, sleigh: true },
      { melody: N.G5, beats: 0.5 },
      { melody: N.A5, beats: 0.5 },
      { melody: N.G5, beats: 0.5 },
      { melody: N.Fs5, beats: 0.5 },
      { melody: N.E5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.0, sleigh: true },
      { melody: N.E5, beats: 1.0 },
      { melody: N.E5, beats: 1.0 },
      { melody: N.A5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 1.0, sleigh: true },
      { melody: N.A5, beats: 0.5 },
      { melody: N.B5, beats: 0.5 },
      { melody: N.A5, beats: 0.5 },
      { melody: N.G5, beats: 0.5 },
      { melody: N.Fs5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 1.0, sleigh: true },
      { melody: N.D5, beats: 1.0 },
      { melody: N.B5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 1.0, sleigh: true },
      { melody: N.B5, beats: 0.5 },
      { melody: N.C6, beats: 0.5 },
      { melody: N.B5, beats: 0.5 },
      { melody: N.A5, beats: 0.5 },
      { melody: N.G5, chord: [N.E3, N.G3, N.B3], bass: N.E3, beats: 1.0, sleigh: true },
      { melody: N.E5, beats: 1.0 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.E5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.0 },
      { melody: N.A5, chord: [N.D4, N.Fs4, N.A4], bass: N.D3, beats: 1.0, sleigh: true },
      { melody: N.Fs5, beats: 1.0 },
      { melody: N.G5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 2.0, sleigh: true },
    ],
  },
  'silent-night': {
    bpm: 84,
    wave: 'sine',
    steps: [
      { melody: N.G4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5 },
      { melody: N.A4, beats: 0.5 },
      { melody: N.G4, beats: 1.0 },
      { melody: N.E4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 3.0 },
      { melody: N.G4, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 1.5 },
      { melody: N.A4, beats: 0.5 },
      { melody: N.G4, beats: 1.0 },
      { melody: N.E4, beats: 3.0 },
      { melody: N.D5, chord: [N.G3, N.B3, N.D4], bass: N.G3, beats: 2.0 },
      { melody: N.D5, beats: 1.0 },
      { melody: N.B4, beats: 3.0 },
      { melody: N.C5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 2.0 },
      { melody: N.C5, beats: 1.0 },
      { melody: N.G4, beats: 3.0 },
    ],
  },
  'snowy-lofi': {
    bpm: 78,
    wave: 'sine',
    steps: [
      { melody: N.E5, chord: [N.F3, N.A3, N.C4, N.E4], bass: N.F3, beats: 1.0 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.C5, beats: 1.5 },
      { melody: N.G4, chord: [N.E3, N.G3, N.B3, N.D4], bass: N.E3, beats: 1.0 },
      { melody: N.A4, beats: 1.0 },
      { melody: N.B4, beats: 1.0 },
      { melody: N.C5, chord: [N.D3, N.F3, N.A3, N.C4], bass: N.D3, beats: 1.5 },
      { melody: N.D5, beats: 0.5 },
      { melody: N.E5, chord: [N.G3, N.B3, N.D4, N.F4], bass: N.G3, beats: 1.0 },
      { melody: N.C5, chord: [N.C4, N.E4, N.G4], bass: N.C3, beats: 2.0 },
    ],
  },
};

class ChristmasMusicSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: ReturnType<typeof setTimeout> | null = null;
  private active = false;
  private sessionId = 0;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(volume: number, muted: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const gainVal = muted ? 0 : Math.max(0, Math.min(1, volume / 100)) * 0.45;
    this.masterGain.gain.setTargetAtTime(gainVal, this.ctx.currentTime, 0.04);
  }

  public isPlaying(): boolean {
    return this.active;
  }

  public stop() {
    this.active = false;
    this.sessionId += 1;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playTrack(trackId: string, volume: number, muted: boolean) {
    this.stop();
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.masterGain) return;

    this.active = true;
    this.setVolume(volume, muted);
    const arrangement = ARRANGEMENTS[trackId] ?? ARRANGEMENTS['jingle-bell-rock'];
    const currentSession = this.sessionId;
    this.scheduleArrangement(arrangement, currentSession);
  }

  private scheduleArrangement(arrangement: SongArrangement, session: number) {
    if (!this.active || session !== this.sessionId) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const secPerBeat = 60 / arrangement.bpm;
    let offset = 0.04;
    const baseTime = ctx.currentTime;

    for (const step of arrangement.steps) {
      const dur = step.beats * secPerBeat;
      const start = baseTime + offset;

      if (step.melody) {
        this.triggerTone(ctx, master, step.melody, arrangement.wave, start, dur * 0.92, 0.24);
        // Thêm âm bội chuông giáng sinh nhẹ ở quãng 8 cao hơn
        this.triggerTone(ctx, master, step.melody * 2, 'sine', start, dur * 0.45, 0.045);
      }

      if (step.chord) {
        const chordDur = Math.max(dur, secPerBeat * 1.4);
        for (const freq of step.chord) {
          this.triggerTone(ctx, master, freq, 'sine', start, chordDur, 0.055);
        }
      }

      if (step.bass) {
        this.triggerTone(ctx, master, step.bass, 'triangle', start, secPerBeat * 1.6, 0.11);
      }

      if (step.sleigh) {
        this.triggerSleighBell(ctx, master, start);
      }

      offset += dur;
    }

    this.loopTimer = setTimeout(() => {
      if (this.active && session === this.sessionId) {
        this.scheduleArrangement(arrangement, session);
      }
    }, Math.max(200, (offset - 0.05) * 1000));
  }

  private triggerTone(
    ctx: AudioContext,
    dest: GainNode,
    freq: number,
    wave: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.08, duration));

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.1, duration + 0.03));
  }

  private triggerSleighBell(ctx: AudioContext, dest: GainNode, startTime: number) {
    const bellFreqs = [2637, 3520];
    for (const freq of bellFreqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.015, startTime + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.15);
    }
  }
}

export const christmasMusicSynth = new ChristmasMusicSynth();

