import { useNow } from '../hooks/useNow.js';
import { formatCountdown } from '../lib/utils.js';

export function Countdown({ deadline, className = '' }) {
  const now = useNow();
  return <span className={`tabular-nums ${className}`}>{formatCountdown(deadline, now)}</span>;
}
