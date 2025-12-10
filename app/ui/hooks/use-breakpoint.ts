import { BREAKPOINT_2XL, BREAKPOINT_LG, BREAKPOINT_MD, BREAKPOINT_SM, BREAKPOINT_XL } from '@/ui/utils/breakpoints';
import { useEffect, useState } from 'react';

// Map breakpoint names to their values
const BREAKPOINT_MAP = {
  sm: BREAKPOINT_SM,
  md: BREAKPOINT_MD,
  lg: BREAKPOINT_LG,
  xl: BREAKPOINT_XL,
  '2xl': BREAKPOINT_2XL,
} as const;

type Breakpoint = keyof typeof BREAKPOINT_MAP;

/**
 * Hook to check if the screen size is below a given breakpoint.
 * @param breakpoint - The breakpoint to check against. Can be a named breakpoint ('sm', 'md', 'lg', 'xl', '2xl') or a custom pixel value (number).
 * @returns boolean indicating if the current screen width is less than or equal to the breakpoint
 */
export function useBreakpoint(breakpoint: Breakpoint | number): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const breakpointValue = typeof breakpoint === 'number' ? breakpoint : BREAKPOINT_MAP[breakpoint];
    const query = `(max-width: ${breakpointValue - 1}px)`;
    const mql = window.matchMedia(query);

    const onChange = () => setMatches(mql.matches);

    // Set initial value
    onChange();

    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [breakpoint]);

  return matches;
}