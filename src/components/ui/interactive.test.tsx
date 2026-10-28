import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { CodeBlock } from './CodeBlock';
import { Disclosure } from './Disclosure';
import { TerminalWindow } from './TerminalWindow';

const CMD = 'curl -fsSL https://example.test/install | bash';
const FALLBACK = "Couldn't copy. Select the text instead.";

function stubClipboard(writeText: ((t: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

describe('CodeBlock', () => {
  test('copy success shows Copied and announces it', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(<CodeBlock code={CMD} />);
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(writeText).toHaveBeenCalledWith(CMD);
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  test('copy without clipboard API shows the fallback message and never Copied', async () => {
    const user = userEvent.setup();
    stubClipboard(undefined);
    render(<CodeBlock code={CMD} />);
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(screen.getByRole('status')).toHaveTextContent(FALLBACK);
    expect(screen.queryByText('Copied')).toBeNull();
  });

  test('rejected writeText shows the fallback message', async () => {
    const user = userEvent.setup();
    stubClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    render(<CodeBlock code={CMD} />);
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(screen.getByRole('status')).toHaveTextContent(FALLBACK);
  });

  test('shows the command and its prompt', () => {
    render(<CodeBlock code={CMD} label="Install" />);
    expect(screen.getByText(CMD).tagName).toBe('CODE');
    expect(screen.getByText('$')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Disclosure', () => {
  test('toggles aria-expanded and hidden', async () => {
    render(
      <Disclosure id="epoch-01" summary="Epoch 01">
        Founding
      </Disclosure>,
    );
    const button = screen.getByRole('button', { name: 'Epoch 01' });
    const panel = document.getElementById('epoch-01-panel')!;
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(panel).not.toBeVisible();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toBeVisible();
  });

  test('aria-controls points at the labelled region', () => {
    render(
      <Disclosure id="epoch-02" summary="Epoch 02" defaultOpen>
        Now
      </Disclosure>,
    );
    const button = screen.getByRole('button', { name: 'Epoch 02' });
    expect(button).toHaveAttribute('aria-controls', 'epoch-02-panel');
    expect(screen.getByRole('region', { name: 'Epoch 02' })).toHaveAttribute('id', 'epoch-02-panel');
  });
});

describe('TerminalWindow tabs', () => {
  const tabs = [
    { id: 'log', label: 'Live log', content: 'log body' },
    { id: 'diff', label: 'Git diff', content: 'diff body' },
    { id: 'config', label: 'rift.toml', content: 'config body' },
  ];

  test('ArrowRight from last wraps to first and moves focus', async () => {
    const user = userEvent.setup();
    render(<TerminalWindow title="~/rift" tabs={tabs} />);
    await user.click(screen.getByRole('tab', { name: 'rift.toml' }));
    await user.keyboard('{ArrowRight}');
    const first = screen.getByRole('tab', { name: 'Live log' });
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('log body');
  });

  test('Home and End jump to the ends', async () => {
    const user = userEvent.setup();
    render(<TerminalWindow title="~/rift" tabs={tabs} />);
    await user.click(screen.getByRole('tab', { name: 'Git diff' }));
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'rift.toml' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Live log' })).toHaveFocus();
  });

  test('only the selected tab has tabIndex 0 and the panel is labelled by it', () => {
    render(<TerminalWindow title="~/rift" tabs={tabs} />);
    const [a, b, c] = screen.getAllByRole('tab');
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1]);
    expect(screen.getByRole('tabpanel', { name: 'Live log' })).toBeInTheDocument();
  });

  test('without tabs it renders children under the title', () => {
    render(<TerminalWindow title="~/rift">plain body</TerminalWindow>);
    expect(screen.getByText('~/rift')).toBeInTheDocument();
    expect(screen.getByText('plain body')).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).toBeNull();
  });
});

test('the scrolling command area is keyboard focusable and labelled', () => {
  render(<CodeBlock code={CMD} label="Install" />);
  const scroller = screen.getByRole('region', { name: 'Install' });
  expect(scroller).toHaveAttribute('tabindex', '0');
  expect(scroller).toHaveTextContent(CMD);
});
