class SoundService {
  private ctx: AudioContext | null = null;
  private isBgmPlaying = false;
  private bgmTimeout: any = null;
  private currentTrackIndex = 0;

  public readonly tracks = [
    { id: 'jingle-bells', name: 'Jingle Bells (Chuông Ngân Vui Tươi)', icon: '🔔' },
    { id: 'merry-christmas', name: 'We Wish You a Merry Christmas', icon: '🎄' },
    { id: 'silent-night', name: 'Silent Night (Đêm Thánh Vô Cùng)', icon: '⭐' },
  ];

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Crystal Christmas Bell Chime
  playBellChime() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7 harmonics

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.18 / (idx + 1), now + idx * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 1.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 1.9);
    });
  }

  // Heart like pop sound
  playLikePop() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Celebratory wishing chime
  playSuccessChime() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.3);
    });
  }

  // Celebratory Fireworks / Fanfare Sound
  playCelebration() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Ascending celebratory fanfare notes
    const chords = [
      [523.25, 659.25, 783.99], // C major
      [587.33, 739.99, 880.0],  // D major
      [659.25, 830.61, 987.77], // E major
      [783.99, 987.77, 1174.66, 1567.98], // G high cascade
    ];

    chords.forEach((chord, chordIdx) => {
      const chordTime = now + chordIdx * 0.14;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, chordTime);

        gain.gain.setValueAtTime(0, chordTime);
        gain.gain.linearRampToValueAtTime(0.12, chordTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, chordTime + 1.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(chordTime);
        osc.stop(chordTime + 1.7);
      });
    });
  }

  // Tiếng vung tay / đấm đập block chuẩn Minecraft khi click chuột
  playMinecraftSwing() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Quét tần số từ cao xuống thấp tạo âm gió vung tay dứt khoát
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.14);
  }

  // Toggle BGM on / off
  toggleBgm(enable?: boolean): boolean {
    if (enable === undefined) {
      this.isBgmPlaying = !this.isBgmPlaying;
    } else {
      this.isBgmPlaying = enable;
    }

    if (this.isBgmPlaying) {
      this.startBgmLoop();
    } else {
      if (this.bgmTimeout) clearTimeout(this.bgmTimeout);
    }

    return this.isBgmPlaying;
  }

  isBgmActive(): boolean {
    return this.isBgmPlaying;
  }

  getCurrentTrack() {
    return this.tracks[this.currentTrackIndex];
  }

  setTrack(index: number) {
    this.currentTrackIndex = (index + this.tracks.length) % this.tracks.length;
    if (this.isBgmPlaying) {
      if (this.bgmTimeout) clearTimeout(this.bgmTimeout);
      this.startBgmLoop();
    }
  }

  nextTrack() {
    this.setTrack(this.currentTrackIndex + 1);
    return this.getCurrentTrack();
  }

  private startBgmLoop() {
    if (!this.isBgmPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;

    let melody: { f: number; d: number; pause: number }[] = [];

    const trackId = this.tracks[this.currentTrackIndex].id;

    if (trackId === 'jingle-bells') {
      // Jingle Bells (E5, E5, E5 | E5, E5, E5 | E5, G5, C5, D5 | E5 | F5, F5, F5, F5 | F5, E5, E5, E5 | E5, D5, D5, E5 | D5, G5)
      melody = [
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.55, pause: 0.16 },

        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.55, pause: 0.16 },

        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 783.99, d: 0.28, pause: 0.08 },
        { f: 523.25, d: 0.38, pause: 0.08 },
        { f: 587.33, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.75, pause: 0.35 },

        { f: 698.46, d: 0.28, pause: 0.08 },
        { f: 698.46, d: 0.28, pause: 0.08 },
        { f: 698.46, d: 0.38, pause: 0.08 },
        { f: 698.46, d: 0.28, pause: 0.08 },
        { f: 698.46, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },

        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 587.33, d: 0.28, pause: 0.08 },
        { f: 587.33, d: 0.28, pause: 0.08 },
        { f: 659.25, d: 0.28, pause: 0.08 },
        { f: 587.33, d: 0.55, pause: 0.2 },
        { f: 783.99, d: 0.75, pause: 0.5 },
      ];
    } else if (trackId === 'merry-christmas') {
      // We Wish You A Merry Christmas (D5, G5, G5, A5, G5, F#5, E5, E5...)
      melody = [
        { f: 587.33, d: 0.35, pause: 0.08 }, // D5
        { f: 783.99, d: 0.35, pause: 0.08 }, // G5
        { f: 783.99, d: 0.2, pause: 0.05 },  // G5
        { f: 880.00, d: 0.2, pause: 0.05 },  // A5
        { f: 783.99, d: 0.2, pause: 0.05 },  // G5
        { f: 739.99, d: 0.2, pause: 0.05 },  // F#5
        { f: 659.25, d: 0.35, pause: 0.1 },  // E5
        { f: 659.25, d: 0.35, pause: 0.2 },  // E5

        { f: 659.25, d: 0.35, pause: 0.08 }, // E5
        { f: 880.00, d: 0.35, pause: 0.08 }, // A5
        { f: 880.00, d: 0.2, pause: 0.05 },  // A5
        { f: 987.77, d: 0.2, pause: 0.05 },  // B5
        { f: 880.00, d: 0.2, pause: 0.05 },  // A5
        { f: 783.99, d: 0.2, pause: 0.05 },  // G5
        { f: 739.99, d: 0.35, pause: 0.1 },  // F#5
        { f: 587.33, d: 0.35, pause: 0.2 },  // D5

        { f: 587.33, d: 0.35, pause: 0.08 }, // D5
        { f: 987.77, d: 0.35, pause: 0.08 }, // B5
        { f: 987.77, d: 0.2, pause: 0.05 },  // B5
        { f: 1046.5, d: 0.2, pause: 0.05 },  // C6
        { f: 987.77, d: 0.2, pause: 0.05 },  // B5
        { f: 880.00, d: 0.2, pause: 0.05 },  // A5
        { f: 783.99, d: 0.35, pause: 0.1 },  // G5
        { f: 659.25, d: 0.35, pause: 0.2 },  // E5

        { f: 587.33, d: 0.2, pause: 0.05 },  // D5
        { f: 587.33, d: 0.2, pause: 0.05 },  // D5
        { f: 659.25, d: 0.35, pause: 0.08 }, // E5
        { f: 880.00, d: 0.35, pause: 0.08 }, // A5
        { f: 739.99, d: 0.35, pause: 0.08 }, // F#5
        { f: 783.99, d: 0.75, pause: 0.5 },  // G5
      ];
    } else {
      // Silent Night (G4, A4, G4, E4 | G4, A4, G4, E4 | D5, D5, B4 | C5, C5, G4...)
      melody = [
        { f: 392.00, d: 0.5, pause: 0.1 }, // G4
        { f: 440.00, d: 0.25, pause: 0.05 }, // A4
        { f: 392.00, d: 0.35, pause: 0.1 }, // G4
        { f: 329.63, d: 0.85, pause: 0.3 }, // E4

        { f: 392.00, d: 0.5, pause: 0.1 }, // G4
        { f: 440.00, d: 0.25, pause: 0.05 }, // A4
        { f: 392.00, d: 0.35, pause: 0.1 }, // G4
        { f: 329.63, d: 0.85, pause: 0.3 }, // E4

        { f: 587.33, d: 0.55, pause: 0.1 }, // D5
        { f: 587.33, d: 0.35, pause: 0.1 }, // D5
        { f: 493.88, d: 0.85, pause: 0.3 }, // B4

        { f: 523.25, d: 0.55, pause: 0.1 }, // C5
        { f: 523.25, d: 0.35, pause: 0.1 }, // C5
        { f: 392.00, d: 0.85, pause: 0.4 }, // G4
      ];
    }

    let offset = 0;
    const now = ctx.currentTime;

    melody.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Warm celesta / bell tone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.f, now + offset);

      gain.gain.setValueAtTime(0, now + offset);
      gain.gain.linearRampToValueAtTime(0.08, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + note.d);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + offset);
      osc.stop(now + offset + note.d);

      offset += note.d + note.pause;
    });

    this.bgmTimeout = setTimeout(() => {
      if (this.isBgmPlaying) {
        this.startBgmLoop();
      }
    }, (offset + 1.8) * 1000);
  }

  // Tiếng ném quả cầu tuyết
  playSnowballThrow() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Tiếng tuyết vỡ tung nhẹ nhàng khi chạm đất / mục tiêu
  playSnowballSplat() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

export const sound = new SoundService();
