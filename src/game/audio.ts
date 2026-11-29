import { getGameItem, setGameItem } from './crazygames';

declare const __INCLUDE_EXTERNAL_MUSIC__: boolean;

const INCLUDE_EXTERNAL_MUSIC =
  typeof __INCLUDE_EXTERNAL_MUSIC__ !== 'undefined' ? __INCLUDE_EXTERNAL_MUSIC__ : true;

const MUTE_KEY = 'super_car_muted_v1';
const SOUND_VOL_KEY = 'super_car_sound_vol_v1';
const MUSIC_VOL_KEY = 'super_car_music_vol_v1';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private tireNoiseNode: AudioBufferSourceNode | null = null;
  private tireFilter: BiquadFilterNode | null = null;
  private tireGain: GainNode | null = null;
  private nitroNoiseNode: AudioBufferSourceNode | null = null;
  private nitroFilter: BiquadFilterNode | null = null;
  private nitroGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = false;
  private soundVolume: number = 0.8;
  private musicVolume: number = 0.35;
  private loopsRunning: boolean = false;
  private customAudioEl: HTMLAudioElement | null = null;
  private musicPlaying: boolean = false;
  private synthTimer: number | null = null;
  private synthStep: number = 0;

  constructor() {
    this.reloadMutedPreference();
    this.startMusic();
  }

  public reloadMutedPreference(): boolean {
    try {
      this.muted = getGameItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    try {
      const sv = getGameItem(SOUND_VOL_KEY);
      if (sv !== null) this.soundVolume = parseFloat(sv) || 0.8;
      const mv = getGameItem(MUSIC_VOL_KEY);
      if (mv !== null) this.musicVolume = parseFloat(mv) || 0.35;
    } catch {}

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.soundVolume * 0.75, this.ctx.currentTime, 0.03);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.muted ? 0 : this.musicVolume;
      if (this.muted) {
        this.customAudioEl.pause();
      } else if (this.musicPlaying) {
        void this.customAudioEl.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      setGameItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(next ? 0 : this.soundVolume * 0.75, this.ctx.currentTime, 0.03);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = next ? 0 : this.musicVolume;
      if (next) {
        this.customAudioEl.pause();
      } else if (this.musicPlaying) {
        void this.customAudioEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public getSoundVolume(): number {
    return this.soundVolume;
  }

  public setSoundVolume(v: number): void {
    this.soundVolume = Math.max(0, Math.min(1, v));
    try {
      setGameItem(SOUND_VOL_KEY, String(this.soundVolume));
    } catch {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.soundVolume * 0.75, this.ctx.currentTime, 0.03);
    }
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    try {
      setGameItem(MUSIC_VOL_KEY, String(this.musicVolume));
    } catch {}
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.muted ? 0 : this.musicVolume;
      if (this.musicVolume > 0 && this.customAudioEl.paused && !this.muted) {
        void this.customAudioEl.play().catch(() => {});
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.62;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public startDrivingLoops(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.loopsRunning) return;

    try {
      // Subtle low-pass engine purr
      this.engineOsc = ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 65;

      this.engineFilter = ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 220;

      this.engineGain = ctx.createGain();
      this.engineGain.gain.value = 0.001;

      this.engineOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();

      // Tire screech loop (modulated bandpass for dynamic drift feel)
      if (this.noiseBuffer) {
        this.tireNoiseNode = ctx.createBufferSource();
        this.tireNoiseNode.buffer = this.noiseBuffer;
        this.tireNoiseNode.loop = true;

        this.tireFilter = ctx.createBiquadFilter();
        this.tireFilter.type = 'bandpass';
        this.tireFilter.frequency.value = 1450;
        this.tireFilter.Q.value = 4.2;

        this.tireGain = ctx.createGain();
        this.tireGain.gain.value = 0.0;

        this.tireNoiseNode.connect(this.tireFilter);
        this.tireFilter.connect(this.tireGain);
        this.tireGain.connect(this.masterGain);
        this.tireNoiseNode.start();

        // Nitro afterburner jet thruster loop
        this.nitroNoiseNode = ctx.createBufferSource();
        this.nitroNoiseNode.buffer = this.noiseBuffer;
        this.nitroNoiseNode.loop = true;

        this.nitroFilter = ctx.createBiquadFilter();
        this.nitroFilter.type = 'bandpass';
        this.nitroFilter.frequency.value = 640;
        this.nitroFilter.Q.value = 1.4;

        this.nitroGain = ctx.createGain();
        this.nitroGain.gain.value = 0.0;

        this.nitroNoiseNode.connect(this.nitroFilter);
        this.nitroFilter.connect(this.nitroGain);
        this.nitroGain.connect(this.masterGain);
        this.nitroNoiseNode.start();
      }

      // Subtle distant siren loop
      this.sirenOsc = ctx.createOscillator();
      this.sirenOsc.type = 'triangle';
      this.sirenOsc.frequency.value = 620;

      this.sirenGain = ctx.createGain();
      this.sirenGain.gain.value = 0.0;

      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.masterGain);
      this.sirenOsc.start();

      this.loopsRunning = true;
      this.startMusic();
    } catch {
      this.stopDrivingLoops();
    }
  }

  private startMusic(): void {
    if (this.musicPlaying) return;
    if (INCLUDE_EXTERNAL_MUSIC) {
      try {
        if (!this.customAudioEl) {
          this.customAudioEl = new Audio('./assets/aistudio/No_copyright_Game_Music_ebec4326.mp3');
          this.customAudioEl.loop = true;
          this.customAudioEl.volume = this.muted ? 0 : this.musicVolume;
        }
        void this.customAudioEl.play().catch(() => {});
        this.musicPlaying = true;
        return;
      } catch {
        // fallback to Web Audio synth groove below
      }
    }
    this.startSynthMusic();
  }

  private startSynthMusic(): void {
    if (this.synthTimer !== null || typeof window === 'undefined') return;
    this.musicPlaying = true;
    const bassNotes = [110, 110, 130.81, 146.83, 98, 98, 123.47, 130.81];
    this.synthTimer = window.setInterval(() => {
      if (!this.musicPlaying || this.muted || this.musicVolume <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const note = bassNotes[this.synthStep % bassNotes.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        const vol = 0.08 * this.musicVolume;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
        this.synthStep = (this.synthStep + 1) % bassNotes.length;
      } catch {
        // ignore
      }
    }, 240);
  }

  private stopMusic(): void {
    this.musicPlaying = false;
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    try {
      if (this.customAudioEl) {
        this.customAudioEl.pause();
      }
    } catch {
      // ignore
    }
  }

  public updateDrivingLoops(params: {
    speedNorm: number;
    drifting: boolean;
    boosting: boolean;
    airborne: boolean;
    wantedLevel: number;
    time: number;
  }): void {
    if (!this.ctx || !this.loopsRunning) return;
    const now = this.ctx.currentTime;

    if (this.engineOsc && this.engineGain && this.engineFilter) {
      const targetFreq = 56 + params.speedNorm * 82 + (params.boosting ? 32 : 0) + (params.airborne ? 20 : 0);
      const targetCutoff = 160 + params.speedNorm * 240 + (params.boosting ? 180 : 0);
      const targetGain = 0.024 + params.speedNorm * 0.026 + (params.boosting ? 0.018 : 0);
      this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      this.engineFilter.frequency.setTargetAtTime(targetCutoff, now, 0.06);
      this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
    }



    if (this.tireGain && this.tireFilter) {
      const screech = params.drifting && !params.airborne ? 0.068 * Math.max(0.35, params.speedNorm) : 0;
      const tirePitch = 1150 + params.speedNorm * 580 + Math.sin(params.time * 18) * 90;
      this.tireFilter.frequency.setTargetAtTime(tirePitch, now, 0.05);
      this.tireGain.gain.setTargetAtTime(screech, now, 0.04);
    }

    if (this.nitroGain && this.nitroFilter) {
      const jetVol = params.boosting ? 0.095 : 0;
      const jetCutoff = params.boosting ? 880 + params.speedNorm * 540 : 420;
      this.nitroFilter.frequency.setTargetAtTime(jetCutoff, now, 0.06);
      this.nitroGain.gain.setTargetAtTime(jetVol, now, 0.05);
    }

    if (this.sirenOsc && this.sirenGain) {
      if (params.wantedLevel > 0) {
        const wail = 660 + Math.sin(params.time * 5.2) * 190;
        const vol = Math.min(0.022, 0.006 + params.wantedLevel * 0.003);
        this.sirenOsc.frequency.setTargetAtTime(wail, now, 0.05);
        this.sirenGain.gain.setTargetAtTime(vol, now, 0.12);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }
  }

  public stopDrivingLoops(): void {
    this.loopsRunning = false;
    this.stopMusic();
    try {
      this.engineOsc?.stop();
      this.tireNoiseNode?.stop();
      this.nitroNoiseNode?.stop();
      this.sirenOsc?.stop();
    } catch {
      // already stopped
    }
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.tireNoiseNode = null;
    this.tireFilter = null;
    this.tireGain = null;
    this.nitroNoiseNode = null;
    this.nitroFilter = null;
    this.nitroGain = null;
    this.sirenOsc = null;
    this.sirenGain = null;
  }

  public playNearMiss(combo: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 440 * Math.pow(1.06, Math.min(combo, 12));
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.09);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playPickup(kind: 'cash' | 'nitro' | 'repair' | 'armor'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes =
      kind === 'cash'
        ? [587.33, 880]
        : kind === 'nitro'
        ? [440, 659.25, 987.77]
        : kind === 'armor'
        ? [392, 523.25, 659.25, 783.99]
        : [392, 523.25];

    notes.forEach((freq, idx) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'nitro' || kind === 'armor' ? 'sawtooth' : 'sine';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(kind === 'armor' ? 0.14 : 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  public playBoost(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Plasma turbine upward sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.34);

    // 2. Deep thruster sub-kick
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.24);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.3);

    // 3. Sweeping jet-ignition whoosh noise
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(2800, now + 0.26);
      bp.Q.value = 1.8;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.2, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.34);
    }

    // 4. Electric shimmer accent
    const shimmer = ctx.createOscillator();
    const shGain = ctx.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(659.25, now + 0.03);
    shimmer.frequency.exponentialRampToValueAtTime(1174.66, now + 0.18);
    shGain.gain.setValueAtTime(0.09, now + 0.03);
    shGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    shimmer.connect(shGain);
    shGain.connect(this.masterGain);
    shimmer.start(now + 0.03);
    shimmer.stop(now + 0.26);
  }

  public playDriftStart(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Crisp rubber tire bite chirp
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      bp.frequency.exponentialRampToValueAtTime(1150, now + 0.12);
      bp.Q.value = 5.0;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.15);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playDriftTurbo(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Turbo blow-off valve hiss + snap
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2900, now);
      hp.frequency.exponentialRampToValueAtTime(1100, now + 0.22);
      hp.Q.value = 2.4;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.17, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(hp);
      hp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.26);
    }

    // Rising twin-tone turbo release chime
    [523.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.036;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playCrash(heavy: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Sub punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 130 : 170, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + (heavy ? 0.28 : 0.14));
    gain.gain.setValueAtTime(heavy ? 0.35 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.3 : 0.16));
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + (heavy ? 0.31 : 0.17));

    // Metallic crunch
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = heavy ? 1600 : 1100;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(heavy ? 0.28 : 0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.26 : 0.12));
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + (heavy ? 0.27 : 0.13));
    }
  }

  public playCopWreck(): void {
    this.playCrash(true);
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(523.25, now + 0.04);
    osc.frequency.setValueAtTime(783.99, now + 0.11);
    gain.gain.setValueAtTime(0.11, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now + 0.04);
    osc.stop(now + 0.29);
  }

  public playRamp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playStarUp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playOffenseAlert(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [520, 390].forEach((freq, i) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playMissileLaunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.28);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playBlast(): void {
    this.stopDrivingLoops();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Deep sub explosion punch
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    subGain.gain.setValueAtTime(0.42, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.64);

    // Explosion blast noise roar
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.72);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.38, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.78);
    }

    // Dramatic descending sting
    const sting = [293.66, 233.08, 174.61];
    sting.forEach((freq, i) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + 0.18 + i * 0.12;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playEnd(victory: boolean): void {
    this.stopDrivingLoops();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const seq = victory ? [523.25, 659.25, 783.99, 1046.5] : [311.13, 277.18, 220, 146.83];
    seq.forEach((freq, i) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = victory ? 'triangle' : 'sawtooth';
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playCelebrationFanfare(rank: 1 | 2 | 3): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes =
      rank === 1
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : rank === 2
        ? [440, 554.37, 659.25, 880, 1108.73]
        : [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, i) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}
