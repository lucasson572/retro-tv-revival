import { useCallback, useRef, useState } from 'react';

export type SomTV = 'power' | 'channel' | 'click' | 'rec';

/** Síntese local: sons curtos, sem downloads nem reprodução antes de um toque. */
export function useTVSounds() {
  const context = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(true);
  const play = useCallback((sound: SomTV) => {
    if (!enabled) return;
    try {
      const audio = context.current ?? new AudioContext();
      context.current = audio;
      void audio.resume();
      const now = audio.currentTime;
      const gain = audio.createGain();
      gain.connect(audio.destination);
      const duration = sound === 'channel' ? 0.24 : sound === 'power' ? 0.18 : 0.065;
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      if (sound === 'channel') {
        const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        source.start(now);
        source.stop(now + duration);
        source.onended = () => gain.disconnect();
      } else {
        const oscillator = audio.createOscillator();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(sound === 'power' ? 180 : sound === 'rec' ? 880 : 480, now);
        oscillator.frequency.exponentialRampToValueAtTime(sound === 'power' ? 700 : 160, now + duration);
        oscillator.connect(gain);
        oscillator.start(now);
        oscillator.stop(now + duration);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      }
    } catch {
      // Um navegador sem áudio continua oferecendo todos os controles da TV.
    }
  }, [enabled]);
  return { enabled, setEnabled, play };
}