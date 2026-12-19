export interface Sky {
  name: string;
  startMinute: number;
  src: string;
  light: boolean;
}

export const SKIES: Sky[] = [
  { name: 'Late night', startMinute: 0, src: '/sky/sky-latenight.webp', light: false },
  { name: 'Pre-dawn', startMinute: 210, src: '/sky/sky-predawn.webp', light: false },
  { name: 'Dawn', startMinute: 330, src: '/sky/sky-dawn.webp', light: true },
  { name: 'Morning', startMinute: 420, src: '/sky/sky-morning.webp', light: false },
  { name: 'Day', startMinute: 600, src: '/sky/sky-day.webp', light: false },
  { name: 'Sunset', startMinute: 960, src: '/sky/sky-sunset.webp', light: false },
  { name: 'Twilight', startMinute: 1110, src: '/sky/sky-twilight.webp', light: false },
  { name: 'Night', startMinute: 1200, src: '/sky/sky-night.webp', light: false },
];

export function skyIndexAt(minuteOfDay: number): number {
  let index = 0;
  SKIES.forEach((sky, i) => {
    if (minuteOfDay >= sky.startMinute) index = i;
  });
  return index;
}
