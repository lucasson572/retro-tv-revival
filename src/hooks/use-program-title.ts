import { useEffect, useState } from 'react';

/** Restart the on-screen program title whenever playback is selected or changes. */
export function useProgramTitle(video: unknown, power: boolean, selection: number) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(Boolean(video) && power);
    if (!video || !power) return;
    const timer = window.setTimeout(() => setVisible(false), 30_000);
    return () => window.clearTimeout(timer);
  }, [video, power, selection]);

  return visible;
}