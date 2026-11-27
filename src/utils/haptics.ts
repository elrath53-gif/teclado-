import { HapticProfileId } from '../types/keyboard';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function triggerTactileFeedback(
  profile: HapticProfileId,
  intensityPercent: number,
  options: { vibrationEnabled: boolean; soundEnabled: boolean; rowIndex?: number }
): void {
  const intensity = Math.max(0.2, Math.min(1, intensityPercent / 100));

  // 1. Hardware Vibration API (for mobile devices)
  if (
    options.vibrationEnabled &&
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    try {
      const baseMs = Math.round(6 + intensity * 12);
      if (profile === 'double') {
        navigator.vibrate([baseMs, 24, Math.max(4, Math.round(baseMs * 0.7))]);
      } else if (profile === 'mechanical') {
        navigator.vibrate(Math.max(5, Math.round(baseMs * 0.75)));
      } else {
        navigator.vibrate(baseMs);
      }
    } catch {
      // Ignore if blocked by browser policy
    }
  }

  // 2. Crisp synthesized Web Audio tactile pulse (simulates physical actuator acoustics)
  if (!options.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const rowPitchOffset = (options.rowIndex ?? 1) * 18;

  const playPulse = (startTime: number, freq: number, dur: number, gainPeak: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(profile === 'mechanical' ? 1800 : 900, startTime);

    osc.type = profile === 'crystal' ? 'triangle' : profile === 'mechanical' ? 'square' : 'sine';
    osc.frequency.setValueAtTime(freq + rowPitchOffset, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.38), startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak * intensity, startTime + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
  };

  if (profile === 'soft') {
    playPulse(now, 155, 0.032, 0.09);
  } else if (profile === 'mechanical') {
    playPulse(now, 320, 0.018, 0.075);
  } else if (profile === 'double') {
    playPulse(now, 210, 0.018, 0.07);
    playPulse(now + 0.036, 260, 0.015, 0.045);
  } else {
    // crystal
    playPulse(now, 420, 0.025, 0.065);
  }
}
