import { useEffect, useState } from 'react';
import { SKIES, skyIndexAt } from '@/data/sky';

const IST_OFFSET_MINUTES = 330;

function istMinuteOfDay(date = new Date()): number {
  return (date.getUTCHours() * 60 + date.getUTCMinutes() + IST_OFFSET_MINUTES) % 1440;
}

export function useSky(override?: string) {
  const [minute, setMinute] = useState(istMinuteOfDay);

  useEffect(() => {
    const id = window.setInterval(() => setMinute(istMinuteOfDay()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const forced = override ? SKIES.findIndex((s) => s.name === override) : -1;
  const index = forced >= 0 ? forced : skyIndexAt(minute);
  return { index, sky: SKIES[index] };
}
