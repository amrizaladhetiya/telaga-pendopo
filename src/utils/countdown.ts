/**
 * Accurate countdown calculation aligned with Asia/Jakarta (+07:00) timestamps.
 * Never produces negative values; gracefully reports when the ceremony day has arrived or passed.
 */

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
  isSameJakartaDay: boolean;
}

const JAKARTA_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getJakartaDateKey(date: Date): string {
  return JAKARTA_DAY_FORMATTER.format(date);
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownState {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
      isSameJakartaDay: false,
    };
  }

  const diffMs = targetMs - nowMs;
  const sameDay =
    getJakartaDateKey(new Date(nowMs)) === getJakartaDateKey(new Date(targetMs));

  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
      isSameJakartaDay: sameDay,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isComplete: false,
    isSameJakartaDay: sameDay,
  };
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
