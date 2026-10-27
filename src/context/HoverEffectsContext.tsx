import React, { ReactNode } from 'react';
import { useMotion } from './MotionContext';

/**
 * Legacy adapter for the current page's FX toggle and scramble effects.
 * Motion is now owned by MotionProvider; this keeps the old components working until phase 2 replaces them.
 */
export const HoverEffectsProvider: React.FC<{ children: ReactNode }> = ({ children }) => <>{children}</>;

export const useHoverEffects = () => {
  const { motionEnabled, setPreference } = useMotion();
  return {
    effectsEnabled: motionEnabled,
    toggleEffects: () => setPreference(motionEnabled ? 'off' : 'on'),
    setEffectsEnabled: (enabled: boolean) => setPreference(enabled ? 'on' : 'off'),
  };
};
