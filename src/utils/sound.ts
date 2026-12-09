// Synthesized Web Audio API Sound Engine + Background Music Controller for ShapeZen
// Includes crystal clear tactile pops, snaps, chimes, victory fanfare, and looped theme music (/assets/aistudio/ShapeSweep_Theme_42d2d210.mp3).

export const THEME_SONG_PATH = `${import.meta.env.BASE_URL || './'}assets/aistudio/ShapeSweep_Theme_42d2d210.mp3`;

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private musicEnabled: boolean = true;
  private bgmAudio: HTMLAudioElement | null = null;
  private interactionUnlockAttached: boolean = false;

  constructor() {
    try {
      const savedSfx = localStorage.getItem('dr_logic_sound');
      if (savedSfx !== null) {
        this.enabled = savedSfx === 'true';
      }
      const savedMusic = localStorage.getItem('shapesweep_music_enabled');
      if (savedMusic !== null) {
        this.musicEnabled = savedMusic === 'true';
      }
    } catch {
      // ignore storage access issues
    }

    if (typeof window !== 'undefined') {
      this.initBackgroundMusic();
    }
  }

  private initBackgroundMusic() {
    if (this.bgmAudio || typeof window === 'undefined') return;
    try {
      const audio = new Audio(THEME_SONG_PATH);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.38;
      audio.addEventListener(
        'error',
        () => {
          if (!audio.src.includes('/public/assets/')) {
            audio.src = './public/assets/aistudio/ShapeSweep_Theme_42d2d210.mp3';
            if (this.musicEnabled) {
              audio.play().catch(() => {});
            }
          }
        },
        { once: true }
      );
      this.bgmAudio = audio;

      if (this.musicEnabled) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            this.attachAutoplayUnlock();
          });
        }
      } else {
        this.attachAutoplayUnlock();
      }
    } catch {
      // ignore audio init errors
    }
  }

  private attachAutoplayUnlock() {
    if (this.interactionUnlockAttached || typeof window === 'undefined') return;
    this.interactionUnlockAttached = true;

    const unlock = () => {
      if (this.musicEnabled && this.bgmAudio && this.bgmAudio.paused) {
        this.bgmAudio.play().catch(() => {});
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public toggleSound(): boolean {
    this.enabled = !this.enabled;
    localStorage.setItem('dr_logic_sound', String(this.enabled));
    if (this.enabled) {
      this.playPickup();
    }
    return this.enabled;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    localStorage.setItem('shapesweep_music_enabled', String(this.musicEnabled));
    this.initBackgroundMusic();
    if (this.bgmAudio) {
      if (this.musicEnabled) {
        this.bgmAudio.play().catch(() => {});
      } else {
        this.bgmAudio.pause();
      }
    }
    return this.musicEnabled;
  }

  public startMusicIfEnabled() {
    this.initBackgroundMusic();
    if (this.musicEnabled && this.bgmAudio && this.bgmAudio.paused) {
      this.bgmAudio.play().catch(() => {});
    }
  }

  public pauseMusicTemporary() {
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this.bgmAudio.pause();
    }
  }

  public resumeMusicIfEnabled() {
    if (this.musicEnabled && this.bgmAudio && this.bgmAudio.paused) {
      this.bgmAudio.play().catch(() => {});
    }
  }

  // Tactile glossy pop when picking up or selecting a piece
  public playPickup() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.075);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  // Satisfying magnetic snap when dropping a piece onto the board
  public playDrop(validCluesIncrease: boolean = false) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(validCluesIncrease ? 880 : 690, now + 0.09);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.125);

    if (validCluesIncrease) {
      // Subtle harmonic sparkle when a clue turns satisfied
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(1046.5, now + 0.04); // C6
      chime.frequency.exponentialRampToValueAtTime(1318.5, now + 0.18); // E6

      chimeGain.gain.setValueAtTime(0.12, now + 0.04);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now + 0.04);
      chime.stop(now + 0.23);
    }
  }

  // Soft wooden thud when returning a piece to the tray
  public playReturn() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.095);
  }

  // Gentle low buzz when a placement directly violates a clue
  public playConflict() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.setValueAtTime(175, now + 0.07);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  }

  // Crystalline arpeggio when using a Hint
  public playHint() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 783.99, 987.77, 1174.66]; // D5, G5, B5, D6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.045;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  // Celebratory chord & sparkle cascade on level victory
  public playWin() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Euphoric major 9th arpeggio: C5, E5, G5, B5, D6, G6
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.075;

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.56);
    });
  }

  // Subtle UI click
  public playClick() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const sound = new SoundManager();
