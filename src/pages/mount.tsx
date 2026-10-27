import { ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { MotionProvider } from '../context/MotionContext';

/** Entry helper for each HTML page. */
export function mountPage(page: ReactNode): void {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MotionProvider>{page}</MotionProvider>
    </StrictMode>,
  );
}
