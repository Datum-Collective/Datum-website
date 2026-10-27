import React from 'react';
import { useMotion } from '../../context/MotionContext';

/** Footer switch that overrides the OS reduced-motion setting for this visitor. */
export const MotionToggle: React.FC = () => {
  const { motionEnabled, setPreference } = useMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={motionEnabled}
      onClick={() => setPreference(motionEnabled ? 'off' : 'on')}
      className="type-small inline-flex min-h-11 lg:min-h-8 items-center gap-2 border border-border-control px-3 text-text-secondary transition-colors duration-(--duration-fast) hover:text-text-primary"
    >
      <span aria-hidden="true" className={`h-2 w-2 ${motionEnabled ? 'bg-accent' : 'border border-text-muted'}`} />
      {`Motion: ${motionEnabled ? 'on' : 'off'}`}
    </button>
  );
};
