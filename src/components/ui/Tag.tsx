import React, { ReactNode } from 'react';

/** Small bordered chip for versions, licences and languages. */
export const Tag: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`type-small inline-flex items-center border border-border-strong px-2 text-text-secondary ${className}`}>
    {children}
  </span>
);
