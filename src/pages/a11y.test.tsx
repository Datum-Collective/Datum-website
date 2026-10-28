import { render } from '@testing-library/react';
import axe from 'axe-core';
import React from 'react';
import { vi } from 'vitest';
import { MotionProvider } from '../context/MotionContext';
import { HomePage } from './HomePage';
import { RiftPage } from './RiftPage';
import { CollectivePage } from './CollectivePage';
import { ContactPage } from './ContactPage';
import { NotFoundPage } from './NotFoundPage';
import { SystemPage } from '../system/SystemPage';

const PAGES: [string, React.FC][] = [
  ['Home', HomePage],
  ['RIFT', RiftPage],
  ['Collective', CollectivePage],
  ['Contact', ContactPage],
  ['404', NotFoundPage],
  ['Style guide', SystemPage],
];

beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline')))));
afterEach(() => vi.unstubAllGlobals());

test.each(PAGES)('%s has no serious or critical accessibility violations', async (_name, Page) => {
  render(
    <MotionProvider>
      <Page />
    </MotionProvider>,
  );
  // jsdom can't compute colour contrast; the in-browser scan covers it.
  const results = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
  const severe = results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
  expect(severe).toEqual([]);
});
