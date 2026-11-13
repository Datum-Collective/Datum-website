export interface PlayInput {
  /** PerformanceNavigationTiming.type, or undefined when the browser keeps no entry. */
  navType: string | undefined;
  referrer: string;
  origin: string;
  motionEnabled: boolean;
}

/** The opening plays on arrival from outside the site and on reload; never on moves within it, back/forward, or with motion off. */
export function shouldPlayOpening({ navType, referrer, origin, motionEnabled }: PlayInput): boolean {
  if (!motionEnabled) return false;
  if (navType === 'reload') return true;
  if (navType !== 'navigate') return false;
  if (!referrer) return true;
  try {
    return new URL(referrer).origin !== origin;
  } catch {
    return true;
  }
}
