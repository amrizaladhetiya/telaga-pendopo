import { useEffect, useState } from 'react';
import { computeCountdown, type CountdownState } from '../utils/countdown';

export function useCountdown(targetIso: string): CountdownState {
  const [state, setState] = useState<CountdownState>(() => computeCountdown(targetIso));

  useEffect(() => {
    setState(computeCountdown(targetIso));
    const timer = window.setInterval(() => {
      const next = computeCountdown(targetIso);
      setState(next);
      if (next.isComplete) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetIso]);

  return state;
}
