/**
 * Procedural Web Audio synthesizer featuring 4 distinct Korean Traditional Music (국악) themes:
 * 1. 'pungnyu'  — 궁중 풍류 (가야금 · 거문고 평조 5음계)
 * 2. 'daegeum'  — 달빛 대금 (대금 계면조 독주 + 시김새 바람소리)
 * 3. 'beomjong' — 사찰 범종 (미륵사지 범종 여음 · 풍경)
 * 4. 'arirang'  — 봄날 아리랑 (세마치장단 해금 · 가야금 합주)
 * Plus footsteps on stone vs. grass and pentatonic UI chimes.
 */

export type BgmTrackId = 'pungnyu' | 'daegeum' | 'beomjong' | 'arirang';

export interface BgmTrackInfo {
  id: BgmTrackId;
  nameKo: string;
  nameEn: string;
  instrumentKo: string;
  instrumentEn: string;
}

export const BGM_TRACKS: BgmTrackInfo[] = [
  {
    id: 'pungnyu',
    nameKo: '궁중 풍류',
    nameEn: 'Royal Pungnyu',
    instrumentKo: '가야금 · 거문고',
    instrumentEn: 'Gayageum & Geomungo',
  },
  {
    id: 'daegeum',
    nameKo: '달빛 대금',
    nameEn: 'Moonlit Daegeum',
    instrumentKo: '대금 계면조',
    instrumentEn: 'Bamboo Flute',
  },
  {
    id: 'beomjong',
    nameKo: '사찰 범종',
    nameEn: 'Temple Bell',
    instrumentKo: '범종 · 풍경 명상',
    instrumentEn: 'Beomjong Meditation',
  },
  {
    id: 'arirang',
    nameKo: '봄날 아리랑',
    nameEn: 'Spring Arirang',
    instrumentKo: '해금 · 세마치장단',
    instrumentEn: 'Haegeum & Janggu',
  },
];

const SCALE_FREQS = {
  A2: 110.0,
  D3: 146.83,
  E3: 164.81,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
} as const;

type NoteKey = keyof typeof SCALE_FREQS;

interface PhraseStep {
  note: NoteKey | null;
  beats: number;
  ornament?: boolean;
  bass?: NoteKey;
  bell?: boolean;
  drum?: 'kung' | 'deok';
}

// 1. 궁중 풍류 (Pyeongjo Gayageum + Geomungo)
const PHRASES_PUNGNYU: PhraseStep[][] = [
  [
    { note: 'A4', beats: 2, bass: 'D3', ornament: true },
    { note: 'B4', beats: 1 },
    { note: 'D5', beats: 2.5, ornament: true },
    { note: 'B4', beats: 1 },
    { note: 'A4', beats: 1.5, bass: 'A3' },
    { note: 'G4', beats: 2, ornament: true },
    { note: 'E4', beats: 2 },
    { note: null, beats: 1.5 },
  ],
  [
    { note: 'E4', beats: 1.5, bass: 'G3' },
    { note: 'G4', beats: 1.5 },
    { note: 'A4', beats: 2.5, ornament: true },
    { note: 'G4', beats: 1 },
    { note: 'E4', beats: 1.5, bass: 'D3' },
    { note: 'D4', beats: 3, ornament: true },
    { note: null, beats: 2 },
  ],
];

// 2. 달빛 대금 (Gyemyeonjo Daegeum Solo: E - G - A - B - D)
const PHRASES_DAEGEUM: PhraseStep[][] = [
  [
    { note: 'E4', beats: 3, ornament: true, bass: 'A2' },
    { note: 'G4', beats: 1.5 },
    { note: 'A4', beats: 3.5, ornament: true },
    { note: 'B4', beats: 1.5 },
    { note: 'A4', beats: 2, ornament: true },
    { note: 'G4', beats: 2.5 },
    { note: 'E4', beats: 3.5, ornament: true, bass: 'E3' },
    { note: null, beats: 2 },
  ],
  [
    { note: 'A4', beats: 2.5, ornament: true, bass: 'A2' },
    { note: 'D5', beats: 3, ornament: true },
    { note: 'B4', beats: 2 },
    { note: 'A4', beats: 2.5, ornament: true },
    { note: 'G4', beats: 2 },
    { note: 'E4', beats: 3.5, ornament: true },
    { note: null, beats: 2.5 },
  ],
];

// 3. 사찰 범종 · 풍경 명상 (Temple Bell & Wind Chimes)
const PHRASES_BEOMJONG: PhraseStep[][] = [
  [
    { note: 'D4', beats: 4, bell: true },
    { note: 'A4', beats: 2.5 },
    { note: 'G4', beats: 2.5 },
    { note: null, beats: 2 },
    { note: 'E5', beats: 2 },
    { note: 'D5', beats: 3 },
    { note: null, beats: 2.5 },
  ],
  [
    { note: 'G3', beats: 4.5, bell: true },
    { note: 'D5', beats: 2 },
    { note: 'A4', beats: 2.5 },
    { note: 'G4', beats: 3 },
    { note: 'E4', beats: 3 },
    { note: null, beats: 3 },
  ],
];

// 4. 봄날 아리랑 (Uplifting 3/4 Semachi Arirang Ensemble)
const PHRASES_ARIRANG: PhraseStep[][] = [
  [
    { note: 'E4', beats: 1.5, bass: 'D3', drum: 'kung' },
    { note: 'G4', beats: 0.75 },
    { note: 'A4', beats: 1.5, ornament: true, drum: 'deok' },
    { note: 'B4', beats: 0.75 },
    { note: 'D5', beats: 1.5, bass: 'G3', ornament: true, drum: 'kung' },
    { note: 'E5', beats: 0.75 },
    { note: 'D5', beats: 1.5, drum: 'deok' },
    { note: 'B4', beats: 0.75 },
    { note: 'A4', beats: 2.25, bass: 'D3', ornament: true, drum: 'kung' },
    { note: null, beats: 0.75 },
  ],
  [
    { note: 'G4', beats: 1.5, bass: 'G3', drum: 'kung' },
    { note: 'A4', beats: 0.75 },
    { note: 'B4', beats: 1.5, ornament: true, drum: 'deok' },
    { note: 'A4', beats: 0.75 },
    { note: 'G4', beats: 1.5, bass: 'D3', drum: 'kung' },
    { note: 'E4', beats: 0.75 },
    { note: 'D4', beats: 2.25, ornament: true, drum: 'deok' },
    { note: null, beats: 1.25 },
  ],
];

class HeritageAudio {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private trackId: BgmTrackId = 'pungnyu';
  private bgmPlaying = false;
  private bgmTimer: number | null = null;
  private masterBgmGain: GainNode | null = null;
  private reverbInput: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;

  private phraseIdx = 0;
  private stepIdx = 0;
  private lastStepTime = 0;
  private noiseBuffer: AudioBuffer | null = null;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getTrack(): BgmTrackId {
    return this.trackId;
  }

  public setTrack(id: BgmTrackId): void {
    if (this.trackId === id && this.bgmPlaying) return;
    this.trackId = id;
    this.phraseIdx = 0;
    this.stepIdx = 0;

    if (!this.enabled) {
      this.enabled = true;
    }

    if (this.bgmPlaying) {
      if (this.bgmTimer !== null) {
        window.clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.stopDronePad();
      if (this.ctx) {
        this.startDronePadForTrack(this.ctx);
      }
      this.scheduleNextBeat();
    } else {
      this.unlockAndStartBgm();
    }
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) {
      this.stopBgm();
    } else {
      this.unlockAndStartBgm();
    }
  }

  /** Call on any user interaction to satisfy browser autoplay policy */
  public unlockAndStartBgm(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.enabled && !this.bgmPlaying) {
          this.startBgm();
        }
      });
    } else if (!this.bgmPlaying) {
      this.startBgm();
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.setupBgmBus(this.ctx);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private setupBgmBus(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    this.masterBgmGain = master;

    const delay1 = ctx.createDelay(1.0);
    delay1.delayTime.value = 0.38;
    const delay2 = ctx.createDelay(1.0);
    delay2.delayTime.value = 0.57;

    const feedback1 = ctx.createGain();
    feedback1.gain.value = 0.28;
    const feedback2 = ctx.createGain();
    feedback2.gain.value = 0.22;

    const dampFilter = ctx.createBiquadFilter();
    dampFilter.type = 'lowpass';
    dampFilter.frequency.value = 1400;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.36;

    const input = ctx.createGain();
    input.connect(master);
    input.connect(delay1);
    input.connect(delay2);

    delay1.connect(dampFilter);
    delay2.connect(dampFilter);
    dampFilter.connect(wetGain);
    wetGain.connect(master);

    delay1.connect(feedback1);
    feedback1.connect(delay1);
    delay2.connect(feedback2);
    feedback2.connect(delay2);

    this.reverbInput = input;
  }

  private startBgm(): void {
    if (!this.ctx || !this.masterBgmGain || this.bgmPlaying) return;
    if (this.ctx.state !== 'running') return;

    this.bgmPlaying = true;
    const now = this.ctx.currentTime;
    this.masterBgmGain.gain.cancelScheduledValues(now);
    this.masterBgmGain.gain.setValueAtTime(Math.max(this.masterBgmGain.gain.value, 0.0001), now);
    this.masterBgmGain.gain.linearRampToValueAtTime(0.62, now + 1.5);

    this.startDronePadForTrack(this.ctx);
    this.scheduleNextBeat();
  }

  private startDronePadForTrack(ctx: AudioContext): void {
    if (!this.reverbInput || this.droneOsc1) return;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 400;

    const droneGain = ctx.createGain();
    droneGain.gain.value = this.trackId === 'beomjong' ? 0.015 : 0.022;

    const f1 = this.trackId === 'daegeum' ? SCALE_FREQS.A2 : SCALE_FREQS.D3;
    const f2 = this.trackId === 'daegeum' ? SCALE_FREQS.E3 : SCALE_FREQS.A3;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = f1;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = f2;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.007;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.reverbInput);

    osc1.start();
    osc2.start();
    lfo.start();

    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;
  }

  private stopDronePad(): void {
    try {
      this.droneOsc1?.stop();
      this.droneOsc2?.stop();
    } catch {
      // Ignore already stopped
    }
    this.droneOsc1 = null;
    this.droneOsc2 = null;
  }

  private stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmPlaying = false;

    if (this.ctx && this.masterBgmGain) {
      const now = this.ctx.currentTime;
      this.masterBgmGain.gain.cancelScheduledValues(now);
      this.masterBgmGain.gain.setValueAtTime(this.masterBgmGain.gain.value, now);
      this.masterBgmGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
    window.setTimeout(() => {
      if (!this.bgmPlaying) {
        this.stopDronePad();
      }
    }, 380);
  }

  private scheduleNextBeat = (): void => {
    if (!this.bgmPlaying || !this.enabled || !this.ctx) return;

    const phrases =
      this.trackId === 'daegeum'
        ? PHRASES_DAEGEUM
        : this.trackId === 'beomjong'
          ? PHRASES_BEOMJONG
          : this.trackId === 'arirang'
            ? PHRASES_ARIRANG
            : PHRASES_PUNGNYU;

    const phrase = phrases[this.phraseIdx % phrases.length];
    const step = phrase[this.stepIdx];

    if (step.note) {
      const freq = SCALE_FREQS[step.note];
      if (this.trackId === 'daegeum') {
        this.playDaegeumNote(freq, step.beats * 0.95, step.ornament ?? false);
      } else if (this.trackId === 'beomjong') {
        if (step.bell) {
          this.playTempleBell(freq);
        } else {
          this.playWindChimeNote(freq);
        }
      } else if (this.trackId === 'arirang') {
        this.playHaegeumNote(freq, step.beats * 0.72, step.ornament ?? false);
      } else {
        this.playGayageumString(freq, 0.068, step.ornament ?? false);
      }
    }

    if (step.bass) {
      this.playGayageumString(SCALE_FREQS[step.bass], 0.046, false, true);
    }
    if (step.drum) {
      this.playJangguPulse(step.drum);
    }

    this.stepIdx += 1;
    if (this.stepIdx >= phrase.length) {
      this.stepIdx = 0;
      this.phraseIdx = (this.phraseIdx + 1) % phrases.length;
    }

    const beatMs =
      this.trackId === 'arirang'
        ? 680
        : this.trackId === 'beomjong'
          ? 960
          : this.trackId === 'daegeum'
            ? 840
            : 860;

    this.bgmTimer = window.setTimeout(this.scheduleNextBeat, Math.round(step.beats * beatMs));
  };

  /** Plucked Korean silk-string synthesis (Gayageum / Geomungo) */
  private playGayageumString(
    freq: number,
    peakGain: number,
    ornament: boolean,
    isBass = false,
  ): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const duration = isBass ? 2.8 : 2.3;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, now);

    if (ornament) {
      oscMain.frequency.setValueAtTime(freq * 0.985, now);
      oscMain.frequency.linearRampToValueAtTime(freq, now + 0.09);

      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 4.6;
      const vibDepth = ctx.createGain();
      vibDepth.gain.setValueAtTime(0, now);
      vibDepth.gain.linearRampToValueAtTime(freq * 0.0085, now + 0.45);
      vibDepth.gain.linearRampToValueAtTime(0, now + duration * 0.85);
      vib.connect(vibDepth);
      vibDepth.connect(oscMain.frequency);
      vib.start(now);
      vib.stop(now + duration);
    }

    const oscOver = ctx.createOscillator();
    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 2, now);
    const overGain = ctx.createGain();
    overGain.gain.value = 0.24;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(isBass ? 950 : 2100, now);
    filter.frequency.exponentialRampToValueAtTime(isBass ? 220 : 380, now + duration * 0.85);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0003, now + duration);

    oscMain.connect(filter);
    oscOver.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    env.connect(bus);

    oscMain.start(now);
    oscOver.start(now);
    oscMain.stop(now + duration + 0.05);
    oscOver.stop(now + duration + 0.05);
  }

  /** Breathy Korean bamboo flute (Daegeum) with soft Sigimsae pitch slide */
  private playDaegeumNote(freq: number, durSec: number, ornament: boolean): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const duration = Math.max(1.2, durSec);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.96, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.18);

    if (ornament) {
      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 4.2;
      const vibDepth = ctx.createGain();
      vibDepth.gain.setValueAtTime(0, now);
      vibDepth.gain.linearRampToValueAtTime(freq * 0.011, now + 0.55);
      vibDepth.gain.linearRampToValueAtTime(0, now + duration * 0.9);
      vib.connect(vibDepth);
      vibDepth.connect(osc.frequency);
      vib.start(now);
      vib.stop(now + duration + 0.05);
    }

    // Subtle bamboo air breath noise
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq * 2.1;
      bp.Q.value = 4.5;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.011, now + 0.22);
      nGain.gain.exponentialRampToValueAtTime(0.0002, now + duration);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(bus);
      noise.start(now);
      noise.stop(now + duration + 0.05);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.28);
    env.gain.setValueAtTime(0.052, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0003, now + duration);

    osc.connect(env);
    env.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /** Deep Korean Bronze Temple Bell (Beomjong) with warm beating overtones */
  private playTempleBell(baseFreq: number): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const partials = [
      { ratio: 0.5, gain: 0.055, dur: 4.8 },
      { ratio: 1.0, gain: 0.048, dur: 4.2 },
      { ratio: 1.005, gain: 0.032, dur: 4.2 }, // slow beating shimmer
      { ratio: 2.0, gain: 0.022, dur: 2.8 },
      { ratio: 2.42, gain: 0.014, dur: 2.0 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(p.gain, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0002, now + p.dur);

      osc.connect(env);
      env.connect(bus);
      osc.start(now);
      osc.stop(now + p.dur + 0.05);
    });
  }

  /** Delicate Temple Eave Wind Chime (Punggyeong) */
  private playWindChimeNote(freq: number): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.036, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0002, now + 2.4);

    osc.connect(env);
    env.connect(bus);
    osc.start(now);
    osc.stop(now + 2.45);
  }

  /** Warm Bowed Korean Two-String Fiddle (Haegeum) */
  private playHaegeumNote(freq: number, durSec: number, ornament: boolean): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const duration = Math.max(0.5, durSec);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.97, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.08);

    if (ornament) {
      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 5.2;
      const vibDepth = ctx.createGain();
      vibDepth.gain.setValueAtTime(0, now);
      vibDepth.gain.linearRampToValueAtTime(freq * 0.012, now + 0.25);
      vib.connect(vibDepth);
      vibDepth.connect(osc.frequency);
      vib.start(now);
      vib.stop(now + duration + 0.05);
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1150;
    filter.Q.value = 1.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.038, now + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0003, now + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /** Soft Janggu hourglass drum pulse for Semachi rhythm */
  private playJangguPulse(hit: 'kung' | 'deok'): void {
    const ctx = this.ctx;
    const bus = this.reverbInput;
    if (!ctx || !bus) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = hit === 'kung' ? 'sine' : 'triangle';

    if (hit === 'kung') {
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.16);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.045, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0003, now + 0.22);
    } else {
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.07);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.022, now + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0003, now + 0.09);
    }

    osc.connect(env);
    env.connect(bus);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playFootstep(onStone: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (now - this.lastStepTime < 0.22) return;
    this.lastStepTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = onStone ? 'triangle' : 'sine';
    const baseFreq = onStone ? 165 + Math.random() * 25 : 95 + Math.random() * 18;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.065);

    filter.type = 'lowpass';
    filter.frequency.value = onStone ? 680 : 320;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(onStone ? 0.036 : 0.024, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.075);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playDiscoveryChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 659.25, 880.0, 1174.66];
    this.playNotes(notes, 0.09, 0.065);
  }

  public playQuizSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 659.25, 783.99, 880.0, 1174.66];
    this.playNotes(notes, 0.075, 0.075);
  }

  public playPortalWarp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [392.0, 587.33, 659.25, 880.0];
    this.playNotes(notes, 0.055, 0.055);
  }

  private playNotes(freqs: number[], spacing: number, peakGain: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const base = ctx.currentTime;

    freqs.forEach((freq, idx) => {
      const start = base + idx * spacing;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0002, start + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.58);
    });
  }
}

export const heritageAudio = new HeritageAudio();
