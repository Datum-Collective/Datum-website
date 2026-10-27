import React, { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'header' | 'footer' | 'nav';
}

/** The single site width (1200px) with responsive side padding. */
export const Container: React.FC<ContainerProps> = ({ children, className = '', as: Tag = 'div' }) => (
  <Tag className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>{children}</Tag>
);
