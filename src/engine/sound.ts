class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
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

  private tone(freq: number, dur: number, type: OscillatorType = 'square', gainVal = 0.08, slideTo?: number) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  playStep() {
    this.tone(110 + Math.random() * 25, 0.04, 'triangle', 0.03, 70);
  }

  playDig(stage: number) {
    const base = 150 + stage * 45;
    this.tone(base, 0.11, 'sawtooth', 0.09, 65);
    setTimeout(() => this.tone(base * 1.4, 0.08, 'square', 0.05, 90), 40);
  }

  playDoorOpen() {
    this.tone(240, 0.14, 'triangle', 0.08, 420);
  }

  playDoorLocked() {
    this.tone(120, 0.08, 'square', 0.08);
    setTimeout(() => this.tone(95, 0.1, 'square', 0.08), 80);
  }

  playUnlock() {
    this.tone(520, 0.07, 'square', 0.08);
    setTimeout(() => this.tone(780, 0.14, 'square', 0.08), 75);
  }

  playHit() {
    this.tone(180, 0.09, 'sawtooth', 0.11, 55);
  }

  playHurt() {
    this.tone(140, 0.15, 'sawtooth', 0.12, 45);
  }

  playPickup() {
    this.tone(580, 0.06, 'square', 0.06);
    setTimeout(() => this.tone(880, 0.1, 'square', 0.06), 60);
  }

  playCraft() {
    this.tone(440, 0.08, 'triangle', 0.08);
    setTimeout(() => this.tone(554, 0.08, 'triangle', 0.08), 80);
    setTimeout(() => this.tone(659, 0.14, 'triangle', 0.09), 160);
  }

  playAlarm() {
    this.tone(660, 0.14, 'sawtooth', 0.07, 440);
  }

  playBoneWhoosh() {
    this.tone(360, 0.09, 'square', 0.05, 190);
  }

  playBlaster() {
    this.tone(120, 0.22, 'sawtooth', 0.09, 45);
    setTimeout(() => this.tone(480, 0.16, 'square', 0.06, 110), 40);
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.16, 'square', 0.08), idx * 110);
    });
  }

  playHorn() {
    this.tone(330, 0.14, 'sawtooth', 0.08);
    this.tone(415, 0.14, 'sawtooth', 0.07);
  }

  playEngineRev() {
    this.tone(95, 0.22, 'sawtooth', 0.09, 240);
  }

  playCrash() {
    this.tone(160, 0.14, 'sawtooth', 0.12, 42);
    setTimeout(() => this.tone(90, 0.12, 'square', 0.09, 36), 45);
  }
}

export const soundFX = new SoundEngine();
