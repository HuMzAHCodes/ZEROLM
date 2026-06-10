"use client";

import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  language: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  // Escape HTML entities for safe rendering
  const escapedCode = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return (
    <div className="rounded-lg overflow-hidden border border-border/80 bg-card shadow-sm group/code">
      {/* Terminal Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-muted/60 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-muted-foreground/70" />
          <span className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
            {language || 'code'}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors px-2 py-0.5 rounded-md hover:bg-muted/80"
          title="Copy code"
        >
          {isCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-primary" />
              <span className="text-primary">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </>
          )}
        </button>
      </div>
      {/* Code Body */}
      <div className="overflow-x-auto">
        <pre className="!m-0 !rounded-none !border-0 !bg-transparent px-5 py-4 text-[13px] leading-[1.65]">
          <code
            className={`language-${language}`}
            dangerouslySetInnerHTML={{ __html: escapedCode }}
          />
        </pre>
      </div>
    </div>
  );
}
