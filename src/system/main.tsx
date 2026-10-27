import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { MotionProvider } from '../context/MotionContext';
import { SystemPage } from './SystemPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <SystemPage />
    </MotionProvider>
  </StrictMode>,
);
