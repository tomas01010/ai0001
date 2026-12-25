/**
 * Web Audio Pixar-style Procedural Soundtrack & Foley Engine
 * Synthesizes rich, warm orchestral beds, character vocal chirps, and Foley sound effects
 */

class SoundtrackEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  private isPlayingMusic: boolean = false;
  private musicInterval: number | null = null;
  private currentMood: string = 'peaceful';
  private chordIndex: number = 0;

  private isMuted: boolean = false;
  private musicVolume: number = 0.45;
  private sfxVolume: number = 0.75;

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMusicVolume(val: number) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setSfxVolume(val: number) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Start procedural orchestral background music corresponding to the scene mood
   */
  public startMusic(mood: string = 'peaceful') {
    this.initContext();
    this.currentMood = mood;
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    // Orchestral beat loop every 1.8 seconds
    const loopInterval = 1800;
    this.musicInterval = window.setInterval(() => {
      if (!this.isPlayingMusic || !this.ctx) return;
      this.playOrchestralBar();
    }, loopInterval);

    // Initial first bar
    this.playOrchestralBar();
  }

  public setMusicMood(mood: string) {
    this.currentMood = mood;
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  /**
   * Generates a measure of warm orchestral instrumentation
   */
  private playOrchestralBar() {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    // Harmonic Chord Progressions in F Major / D Minor (warm, magical Pixar feeling)
    const peacefulChords = [
      [349.23, 440.0, 523.25, 698.46], // F maj
      [261.63, 329.63, 392.0, 523.25], // C maj
      [293.66, 349.23, 440.0, 587.33], // D min
      [233.08, 293.66, 349.23, 466.16], // Bb maj
    ];

    const triumphantChords = [
      [349.23, 440.0, 523.25, 698.46], // F
      [392.0, 493.88, 587.33, 783.99], // G
      [440.0, 554.37, 659.25, 880.0],  // A maj
      [523.25, 659.25, 783.99, 1046.5], // High C
    ];

    const chords = this.currentMood === 'triumphant' || this.currentMood === 'celebrating'
      ? triumphantChords
      : peacefulChords;

    const currentChord = chords[this.chordIndex % chords.length];
    this.chordIndex++;

    // 1. Soft Warm Flute Pad (Soft Sine with Gentle Vibrato)
    currentChord.forEach((freq, idx) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.5, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 1.8);
    });

    // 2. Playful Pizzicato Strings Arpeggio (plucked staccato)
    currentChord.forEach((freq, noteIdx) => {
      if (!this.ctx || !this.musicGain) return;
      const delay = noteIdx * 0.35;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.06, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.35);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.4);
    });

    // 3. Celesta / Music Box High Sparkle
    if (this.currentMood === 'sparkle' || this.currentMood === 'triumphant') {
      const sparkleFreq = currentChord[currentChord.length - 1] * 2;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(sparkleFreq, now + 0.8);

      gain.gain.setValueAtTime(0, now + 0.8);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.82);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now + 0.8);
      osc.stop(now + 1.5);
    }
  }

  // ==========================================
  // CHARACTER SOUND EFFECTS & FOLEY
  // ==========================================

  /**
   * Coco's happy little chick chirp
   */
  public playCocoChirp(tone: 'happy' | 'sad' | 'excited' = 'happy') {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const baseFreq = tone === 'sad' ? 1200 : tone === 'excited' ? 1800 : 1500;
    const targetFreq = tone === 'sad' ? 950 : tone === 'excited' ? 2400 : 2100;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.1, now + 0.16);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.2);

    // Second little follow-up chirp for "peep-peep"
    if (tone !== 'sad') {
      setTimeout(() => {
        if (!this.ctx || !this.sfxGain) return;
        const now2 = this.ctx.currentTime;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(targetFreq * 0.9, now2);
        osc2.frequency.exponentialRampToValueAtTime(targetFreq * 1.2, now2 + 0.08);

        gain2.gain.setValueAtTime(0, now2);
        gain2.gain.linearRampToValueAtTime(0.14, now2 + 0.02);
        gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.14);

        osc2.connect(gain2);
        gain2.connect(this.sfxGain);

        osc2.start(now2);
        osc2.stop(now2 + 0.16);
      }, 100);
    }
  }

  /**
   * Fluttering wing flap sound
   */
  public playWingFlap() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Buffer of white noise filtered down for soft feather fluttering
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.Q.setValueAtTime(3, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
    noise.stop(now + 0.16);
  }

  /**
   * Magical Rainbow Balloon crystalline chime sparkle
   */
  public playBalloonChime() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const notes = [1046.5, 1318.5, 1567.98, 2093.0]; // High C major pentatonic
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const delay = i * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.1, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + delay);
      osc.stop(now + delay + 0.85);
    });
  }

  /**
   * Jump sound (comical bounce)
   */
  public playJumpBoing(powerLevel: number = 1) {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const startFreq = 220;
    const endFreq = 220 + powerLevel * 280;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.25);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.32);
  }

  /**
   * Soft tumble into clover
   */
  public playSoftTumble() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.18);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  /**
   * Crisp apple pluck snap
   */
  public playApplePluck() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  /**
   * Big victory triumph fanfare and celebration sparkles
   */
  public playVictoryCelebration() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Major Triad Fanfare [C5, E5, G5, C6]
    const fanfare = [
      { f: 523.25, t: 0.0, d: 0.15 },
      { f: 659.25, t: 0.15, d: 0.15 },
      { f: 783.99, t: 0.3, d: 0.2 },
      { f: 1046.5, t: 0.55, d: 0.8 },
    ];

    fanfare.forEach(({ f, t, d }) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);

      gain.gain.setValueAtTime(0, now + t);
      gain.gain.linearRampToValueAtTime(0.22, now + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });

    // Followed by shimmering celebration cascade
    setTimeout(() => {
      this.playBalloonChime();
    }, 600);
  }
}

export const soundtrackEngine = new SoundtrackEngine();
