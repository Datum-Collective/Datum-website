import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  prompt?: string;
  /** Optional caption above the command, e.g. "Install". */
  label?: string;
}

type CopyState = 'idle' | 'copied' | 'failed';

const MESSAGES: Record<CopyState, string> = {
  idle: '',
  copied: 'Copied',
  failed: "Couldn't copy. Select the text instead.",
};

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, prompt = '$', label }) => {
  const [state, setState] = useState<CopyState>('idle');
  const resetRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetRef.current), []);

  const copy = async () => {
    window.clearTimeout(resetRef.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code);
      setState('copied');
      resetRef.current = window.setTimeout(() => setState('idle'), 2000);
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="border border-border-strong bg-surface-1">
      {label && <p className="type-label text-text-muted border-b border-border px-4 py-2">{label}</p>}
      <div className="flex items-center gap-3 p-2 pl-4">
        {/* Long commands scroll sideways; focusable and labelled so keyboard users can scroll them too. */}
        <div role="region" aria-label={label ?? 'Command'} tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-2">
          <span className="type-code text-text-muted select-none mr-3" aria-hidden="true">
            {prompt}
          </span>
          <code className="type-code text-text-primary whitespace-pre">{code}</code>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-11 lg:min-h-8 shrink-0 items-center gap-2 border border-border-control px-3 font-mono text-[0.8125rem] font-medium text-text-primary transition-colors duration-(--duration-fast) ease-(--ease-out) hover:bg-surface-2"
        >
          {state === 'copied' ? (
            <Check className="h-4 w-4 text-success" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          Copy{' '}
          <span className="sr-only">command</span>
        </button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`type-small px-4 ${state === 'idle' ? 'sr-only' : 'pb-3'} ${state === 'failed' ? 'text-danger' : 'text-success'}`}
      >
        {MESSAGES[state]}
      </p>
    </div>
  );
};
