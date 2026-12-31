import { useEffect, useState } from 'react';

/** True for a moment after `count` has gone up: somebody was touched, and shows it. */
export function useReaction(count: number, ms: number): boolean {
  const [settled, setSettled] = useState(count);
  useEffect(() => {
    if (count === settled) return;
    const timer = setTimeout(() => setSettled(count), ms);
    return () => clearTimeout(timer);
  }, [count, settled, ms]);
  return count !== settled;
}
