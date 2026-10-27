import { ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { MotionProvider } from '../context/MotionContext';
import { scrollToHash } from './scrollToHash';

/** Entry helper for each HTML page. */
export function mountPage(page: ReactNode): void {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MotionProvider>{page}</MotionProvider>
    </StrictMode>,
  );
  // Honour links like /rift#install once the page exists (two frames: React commits, then layout settles).
  requestAnimationFrame(() => requestAnimationFrame(() => scrollToHash(window.location.hash)));
}
