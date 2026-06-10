"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { Message } from "@/lib/types";
import { ChatMessage } from "./chat-message";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessagesProps {
  messages: Message[];
  streamingMessageId?: string | null;
}

export function ChatMessages({ messages, streamingMessageId }: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const isUserScrollingRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const prevMessageCountRef = useRef(messages.length);
  const prevStreamingIdRef = useRef<string | null | undefined>(streamingMessageId);

  // Visible state for scroll buttons
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [showScrollUp, setShowScrollUp] = useState(false);

  // ─── Instant scroll (no animation) ───────────────────────────
  const snapToBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    lastScrollTopRef.current = el.scrollHeight;
  }, []);

  // ─── Smooth scroll (for user-initiated jumps) ────────────────
  const smoothScrollToBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = true;
    isUserScrollingRef.current = false;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, []);

  const smoothScrollToTop = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = false;
    isUserScrollingRef.current = true;
    el.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // ─── Scroll event handler ───────────────────────────────────
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const distFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const distFromTop = el.scrollTop;

    // Detect user-initiated upward scroll
    // Ignore programmatic scrolls by comparing with actual scrollHeight changes
    if (el.scrollTop < lastScrollTopRef.current - 10) {
      // User scrolled up explicitly
      isUserScrollingRef.current = true;
      shouldAutoScrollRef.current = false;
    }

    // Re-enable auto-scroll when user reaches the bottom
    if (distFromBottom <= 30) {
      shouldAutoScrollRef.current = true;
      isUserScrollingRef.current = false;
    }

    lastScrollTopRef.current = el.scrollTop;

    // Toggle button visibility
    setShowScrollDown(distFromBottom > 200);
    setShowScrollUp(distFromTop > 400);
  }, []);

  // ─── Effect 1: New message added → snap to bottom ───────────
  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      // A new message was added — always follow
      shouldAutoScrollRef.current = true;
      isUserScrollingRef.current = false;
      
      // Delay snap slightly to let React commit the DOM nodes
      setTimeout(snapToBottom, 10);
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length, snapToBottom]);

  // ─── Effect 2: Streaming content updates → track bottom ─────
  useEffect(() => {
    if (streamingMessageId && shouldAutoScrollRef.current) {
      snapToBottom();
    }
  }, [messages, streamingMessageId, snapToBottom]);

  // ─── Effect 2b: Streaming just ended → lock scroll at bottom ─
  useEffect(() => {
    const wasStreaming = prevStreamingIdRef.current;
    prevStreamingIdRef.current = streamingMessageId;

    // Transition from streaming → idle: pin scroll to bottom
    if (wasStreaming && !streamingMessageId && shouldAutoScrollRef.current) {
      // Immediate snap
      snapToBottom();
      // Also snap after React finishes any pending layout work
      requestAnimationFrame(() => snapToBottom());
      // And one more after any async markdown/code-block re-layout
      const timer = setTimeout(() => snapToBottom(), 50);
      return () => clearTimeout(timer);
    }
  }, [streamingMessageId, snapToBottom]);

  // ─── Effect 3: ResizeObserver — catches DOM height changes ──
  // that React rerenders miss (images loading, code blocks, etc.)
  // Stays alive briefly after streaming ends to catch final reflows.
  useEffect(() => {
    const isActive = !!streamingMessageId;
    const wasStreaming = prevStreamingIdRef.current;
    // Keep observer alive during streaming AND for a brief grace period after
    if (!isActive && !wasStreaming) return;

    const el = containerRef.current;
    if (!el) return;

    let lastKnownHeight = el.scrollHeight;

    const observer = new ResizeObserver(() => {
      if (!shouldAutoScrollRef.current) return;
      const newHeight = el.scrollHeight;
      if (newHeight !== lastKnownHeight) {
        lastKnownHeight = newHeight;
        el.scrollTop = newHeight;
      }
    });

    // Observe the inner content wrapper
    const inner = el.firstElementChild;
    if (inner) observer.observe(inner);

    // If streaming just ended, keep observer alive for 500ms then disconnect
    if (!isActive) {
      const timer = setTimeout(() => observer.disconnect(), 500);
      return () => { clearTimeout(timer); observer.disconnect(); };
    }

    return () => observer.disconnect();
  }, [streamingMessageId]);

  return (
    <div className="relative flex-1 overflow-hidden h-full">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto overscroll-contain chat-scrollbar"
        style={{ scrollBehavior: "auto" }}
      >
        <div
          className="p-4 md:p-6 space-y-6"
          style={{ minHeight: "100%" }}
        >
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={
                streamingMessageId === message.id && !message.content
              }
            />
          ))}
          {/* Invisible anchor at the very bottom */}
          <div ref={bottomAnchorRef} aria-hidden className="h-px" />
        </div>
      </div>

      {/* ── Scroll-to-top button ─────────────────────────────── */}
      <button
        onClick={smoothScrollToTop}
        className={cn(
          "absolute top-3 right-3 z-30 h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all duration-300 shadow-lg",
          showScrollUp
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        )}
        aria-label="Scroll to top"
      >
        <ChevronUp className="h-4 w-4" />
      </button>

      {/* ── Scroll-to-bottom button ──────────────────────────── */}
      <button
        onClick={smoothScrollToBottom}
        className={cn(
          "absolute bottom-3 right-3 z-30 h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all duration-300 shadow-lg",
          showScrollDown
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-2 pointer-events-none"
        )}
        aria-label="Scroll to bottom"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  );
}
