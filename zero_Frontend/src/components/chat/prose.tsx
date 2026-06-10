"use client";

import { useEffect, useRef } from 'react';

// A custom component to render HTML and apply syntax highlighting
export function Prose({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelectorAll('pre code').forEach((block) => {
        block.parentElement!.style.whiteSpace = 'pre-wrap';
        block.parentElement!.style.wordWrap = 'break-word';
        block.parentElement!.style.overflowX = 'auto';
    });
  }, [html]);

  return (
    <div
      ref={ref}
      className="prose max-w-none break-words"
      style={{
        wordBreak: 'break-word',
        overflowWrap: 'anywhere',
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}