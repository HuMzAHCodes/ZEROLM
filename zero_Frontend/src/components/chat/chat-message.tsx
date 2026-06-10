"use client";

import type { Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { ChatAvatar } from "./chat-avatar";
import { Prose } from "./prose";
import { parseMarkdown } from "@/lib/markdown";
import { CodeBlock } from "./code-block";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

// Function to split markdown content into text and code parts
const splitMarkdown = (markdown: string): { type: 'text' | 'code'; content: string, lang?: string }[] => {
  if (!markdown) return [];
  const codeBlockRegex = /(```(\w*)\n[\s\S]*?```)/g;
  const parts = markdown.split(codeBlockRegex);
  const result: { type: 'text' | 'code'; content: string, lang?: string }[] = [];
  
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.match(codeBlockRegex)) {
      const langMatch = part.match(/```(\w*)/);
      const language = langMatch ? langMatch[1] : 'plaintext';
      const codeContent = part.replace(/```(\w*)\n|```/g, '');
      result.push({ type: 'code', content: codeContent, lang: language });
      // The regex split includes the delimiter, so we skip the next two parts which are the full match and the language capture group
      i += 2; 
    } else if (part.trim() !== '') {
      result.push({ type: 'text', content: part });
    }
  }
  return result;
};

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === "user";
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const logoSrc = mounted && resolvedTheme === "dark" 
    ? "/logo_dark_theme.jpg" 
    : "/logo_light_theme.jpg";

  if (isUser) {
    const htmlContent = parseMarkdown(message.content);
    return (
      <div className="flex items-start gap-4 animate-enter-from-bottom justify-end w-full pb-2">
        <div className="bg-primary/10 text-foreground border border-primary/20 rounded-2xl rounded-br-none px-5 py-3.5 max-w-[85%] break-words overflow-wrap-anywhere min-w-0 shadow-sm relative group flex flex-col gap-3">
          {message.image_url && (
            <div className="relative w-full max-w-[300px] overflow-hidden rounded-lg border border-border/50">
              <img 
                src={message.image_url} 
                alt="Attached image" 
                className="w-full h-auto object-cover max-h-[300px]"
              />
            </div>
          )}
          {message.content && <Prose html={htmlContent} />}
        </div>
      </div>
    );
  }

  // Handle assistant messages
  const displayContent = isStreaming && !message.content ? "..." : message.content;
  const contentParts = splitMarkdown(displayContent);

  return (
    <div
      className={cn(
        "flex items-start gap-4 w-full py-4 px-2 sm:px-4 rounded-xl transition-all duration-300 relative group",
        // Only animate on initial render, not during streaming updates
        !isStreaming && "animate-enter-from-bottom",
        isStreaming ? "bg-muted/10 border border-border/20 backdrop-blur-sm" : "hover:bg-muted/30"
      )}
      style={{
        // Aggressive containment for smooth rendering
        contain: 'layout style',
        contentVisibility: isStreaming ? 'auto' : 'visible',
        // GPU acceleration
        transform: 'translateZ(0)',
        willChange: isStreaming ? 'contents' : 'auto',
        // Prevent layout shifts
        minHeight: isStreaming && message.content ? '1px' : 'auto',
      }}
    >
      <div className="absolute left-0 top-6 bottom-6 w-[3px] bg-gradient-to-b from-primary/50 via-primary/10 to-transparent rounded-r-full opacity-50" />
      
      <Avatar className="h-7 w-7 flex-shrink-0 mt-1 ring-1 ring-border/50 ring-offset-1 ring-offset-background ml-1 shadow-sm">
        <AvatarImage src={logoSrc} alt="Chatbot" />
        <AvatarFallback className="bg-accent text-accent-foreground">
          <ChatAvatar />
        </AvatarFallback>
      </Avatar>
      <div 
        className="flex flex-col gap-4 max-w-4xl w-full min-w-0"
        style={{
          contain: 'layout style',
        }}
      >
        {isStreaming && !message.content ? (
          <div className="flex items-end gap-[2px] h-6 px-2 mt-1">
            <span className="equalizer-bar" />
            <span className="equalizer-bar" />
            <span className="equalizer-bar" />
          </div>
        ) : (
          contentParts.map((part, index) => {
            if (part.type === 'code') {
              return (
                <CodeBlock 
                  key={index}
                  language={part.lang || 'plaintext'}
                  code={part.content}
                />
              );
            } else {
              const htmlContent = parseMarkdown(part.content);
              return (
                <div 
                  key={index} 
                  className="break-words min-w-0"
                  style={{
                    // Prevent reflow during streaming
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    // Optimize rendering
                    transform: 'translateZ(0)',
                  }}
                >
                   <Prose html={htmlContent} />
                </div>
              );
            }
          })
        )}
      </div>
    </div>
  );
}
