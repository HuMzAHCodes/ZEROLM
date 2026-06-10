"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Send,
  StopCircle,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  File as FileIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AttachedFile {
  id: string;
  file: File;
  preview?: string; // Data URL for images
}

interface ChatInputProps {
  onSendMessage: (content: string, files?: File[]) => void;
  disabled?: boolean;
}

export function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [content, setContent] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // ─── Auto-resize textarea ───────────────────────────────────
  const resizeTextarea = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Save scrolled position
    const currentScrollTop = textarea.scrollTop;

    // Temporarily set height to 0 to get true scrollHeight
    textarea.style.height = "0px";
    const scrollHeight = textarea.scrollHeight;
    
    // Clamp between 1 line (~44px) and 12 lines (~288px)
    const maxHeight = 288;
    const nextHeight = Math.min(Math.max(scrollHeight, 44), maxHeight);
    
    textarea.style.height = `${nextHeight}px`;

    // Manage overflow to hide scrollbar track when empty/small
    if (scrollHeight >= maxHeight) {
      textarea.style.overflowY = "auto";
    } else {
      textarea.style.overflowY = "hidden";
    }

    // Restore scrolled position
    if (currentScrollTop > 0) {
      textarea.scrollTop = currentScrollTop;
    }
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [content, resizeTextarea]);

  // ─── Submit ─────────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;

    if (content.trim() || attachedFiles.length > 0) {
      const files = attachedFiles.length > 0
        ? attachedFiles.map((af) => af.file)
        : undefined;
      onSendMessage(content, files);
      setContent("");
      setAttachedFiles([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = "0px";
        textareaRef.current.style.overflowY = "hidden";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  // ─── File Handling ──────────────────────────────────────────
  const processFiles = useCallback((fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    const newAttachments: AttachedFile[] = [];

    files.forEach((file) => {
      const attachment: AttachedFile = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
      };

      // Generate preview for images
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setAttachedFiles((prev) =>
            prev.map((af) =>
              af.id === attachment.id
                ? { ...af, preview: e.target?.result as string }
                : af
            )
          );
        };
        reader.readAsDataURL(file);
      }

      newAttachments.push(attachment);
    });

    setAttachedFiles((prev) => [...prev, ...newAttachments]);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = ""; // Reset input
    }
  };

  const removeFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((af) => af.id !== id));
  };

  // ─── Drag & Drop ───────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (!disabled && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // ─── Paste handler for images ──────────────────────────────
  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) imageFiles.push(file);
      }
    }
    if (imageFiles.length > 0) {
      processFiles(imageFiles);
    }
  };

  // ─── File Icon Selector ────────────────────────────────────
  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) return ImageIcon;
    if (file.type === "application/pdf") return FileText;
    return FileIcon;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const hasContent = content.trim().length > 0 || attachedFiles.length > 0;
  const isMultiLine =
    textareaRef.current
      ? textareaRef.current.scrollHeight > 52
      : false;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-3 pt-2 flex flex-col gap-1.5">
      {/* ─── Main Input Card ─────────────────────────────────── */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col bg-card/70 backdrop-blur-xl border shadow-lg transition-all duration-300",
          // Shape: pill when single-line, rounded rectangle when multi-line or files attached
          isMultiLine || attachedFiles.length > 0
            ? "rounded-2xl"
            : "rounded-full",
          // Border glow states
          isDragOver
            ? "border-primary/60 shadow-[0_0_0_2px_hsl(var(--primary)/0.15),0_0_30px_-5px_hsl(var(--primary)/0.2)]"
            : isFocused
              ? "border-border/80 shadow-[0_0_0_1px_hsl(var(--primary)/0.15),0_0_20px_-5px_hsl(var(--primary)/0.1)]"
              : "border-border/40",
          disabled && "opacity-60"
        )}
      >
        {/* ─── File Attachments Preview ──────────────────────── */}
        {attachedFiles.length > 0 && (
          <div className="px-4 pt-3 pb-1 flex flex-wrap gap-2">
            {attachedFiles.map((af) => {
              const IconComponent = getFileIcon(af.file);
              return (
                <div
                  key={af.id}
                  className="group/file relative flex items-center gap-2 bg-muted/60 border border-border/50 rounded-lg px-3 py-2 text-sm transition-colors hover:border-border"
                >
                  {af.preview ? (
                    <img
                      src={af.preview}
                      alt={af.file.name}
                      className="h-8 w-8 rounded object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                      <IconComponent className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex flex-col min-w-0 max-w-[140px]">
                    <span className="text-xs font-medium truncate text-foreground">
                      {af.file.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatFileSize(af.file.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(af.id)}
                    className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-muted-foreground/80 text-background flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity hover:bg-destructive"
                    aria-label={`Remove ${af.file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ─── Drag Overlay ──────────────────────────────────── */}
        {isDragOver && (
          <div className="absolute inset-0 z-20 rounded-[inherit] bg-primary/5 border-2 border-dashed border-primary/40 flex items-center justify-center pointer-events-none">
            <div className="flex items-center gap-2 text-primary font-medium text-sm">
              <Paperclip className="h-5 w-5" />
              Drop files here
            </div>
          </div>
        )}

        {/* ─── Input Row ─────────────────────────────────────── */}
        <div className="flex items-end gap-1">
          {/* Attach Button */}
          <div className="flex items-end pb-2.5 pl-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200",
                "text-muted-foreground hover:text-foreground hover:bg-muted/80",
                disabled && "pointer-events-none opacity-40"
              )}
              title="Attach file"
            >
              <Paperclip className="h-[18px] w-[18px]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="sr-only"
              onChange={handleFileSelect}
              accept="image/*,.pdf,.txt,.md,.csv,.json,.py,.js,.ts,.jsx,.tsx,.html,.css"
            />
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              if (!disabled) setContent(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onPaste={handlePaste}
            placeholder={
              disabled
                ? "ZeroLM is processing..."
                : "Message ZeroLM..."
            }
            disabled={disabled}
            className={cn(
              "flex-1 bg-transparent border-none py-3 resize-none",
              "focus:outline-none focus:ring-0 chat-scrollbar",
              "font-body text-[15px] leading-relaxed text-foreground",
              "placeholder:text-muted-foreground/60",
              "disabled:cursor-not-allowed"
            )}
            rows={1}
          />

          {/* Send Button */}
          <div className="flex items-end pb-2.5 pr-2">
            <button
              type="submit"
              disabled={!disabled && !hasContent}
              className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300 shrink-0",
                disabled
                  ? "bg-destructive/90 text-destructive-foreground hover:bg-destructive animate-pulse"
                  : hasContent
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_-3px_hsl(var(--primary)/0.4)]"
                    : "bg-muted/60 text-muted-foreground/50 cursor-not-allowed"
              )}
              title={disabled ? "Stop generating" : "Send message"}
            >
              {disabled ? (
                <StopCircle className="h-[18px] w-[18px]" />
              ) : (
                <Send className="h-[17px] w-[17px] translate-x-[1px]" />
              )}
            </button>
          </div>
        </div>
      </form>

      {/* ─── Footer Hints ────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 text-[11px] text-muted-foreground/50">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="bg-muted/60 px-1.5 py-0.5 rounded text-[10px] border border-border/30 font-mono leading-none">
              Enter
            </kbd>
            <span>send</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-muted/60 px-1.5 py-0.5 rounded text-[10px] border border-border/30 font-mono leading-none">
              Shift+Enter
            </kbd>
            <span>new line</span>
          </span>
        </div>
        <span>ZeroLM may produce inaccurate results</span>
      </div>
    </div>
  );
}
