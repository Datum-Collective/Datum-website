import React from 'react';

interface StatusDotProps {
  status: 'success' | 'danger';
  /** Always shown: colour is never the only signal. Render only from real data. */
  children: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({ status, children }) => (
  <span className="type-small inline-flex items-center gap-2 text-text-secondary">
    <span aria-hidden="true" className={`h-2 w-2 shrink-0 ${status === 'success' ? 'bg-success' : 'bg-danger'}`} />
    {children}
  </span>
);
