import React from 'react';

/** First focusable element on the page; visible only when focused. */
export const SkipLink: React.FC<{ targetId?: string }> = ({ targetId = 'main' }) => (
  <a
    href={`#${targetId}`}
    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary-fill focus:px-4 focus:py-3 focus:font-mono focus:text-sm focus:font-medium focus:text-on-primary"
  >
    Skip to content
  </a>
);
