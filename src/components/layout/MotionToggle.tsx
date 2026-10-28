import React from 'react';
import { Pause, Play } from 'lucide-react';
import { useMotion } from '../../context/MotionContext';

/**
 * Header switch that turns all site motion on or off, overriding the OS reduced-motion setting for this visitor.
 * `compact` is the icon-only form used beside the phone menu button.
 */
export const MotionToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { motionEnabled, setPreference } = useMotion();
  const toggle = () => setPreference(motionEnabled ? 'off' : 'on');

  if (compact) {
    const Glyph = motionEnabled ? Pause : Play;
    return (
      <button
        type="button"
        role="switch"
        aria-checked={motionEnabled}
        aria-label="Motion"
        title={motionEnabled ? 'Turn motion off' : 'Turn motion on'}
        onClick={toggle}
        className="inline-flex min-h-11 min-w-11 items-center justify-center text-text-secondary transition-colors duration-(--duration-fast) hover:text-text-primary"
      >
        <Glyph aria-hidden="true" className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={motionEnabled}
      onClick={toggle}
      className="type-small inline-flex min-h-11 lg:min-h-8 items-center gap-2 border border-border-control px-3 text-text-secondary transition-colors duration-(--duration-fast) hover:text-text-primary"
    >
      <span aria-hidden="true" className={`h-2 w-2 ${motionEnabled ? 'bg-accent' : 'border border-text-muted'}`} />
      Motion:{' '}
      {/* Fixed 3-character slot so "on" and "off" take the same width and nothing in the header shifts. */}
      <span data-state-word className="inline-block w-[3ch] text-left">
        {motionEnabled ? 'on' : 'off'}
      </span>
    </button>
  );
};
