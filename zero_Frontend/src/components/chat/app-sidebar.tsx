"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, GitBranch, PanelLeftClose, PanelRightClose } from "lucide-react";
import type { Chat } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatIcons } from "@/components/chat-icons";
import { formatDistanceToNow } from "date-fns";
import { ThemeSwitcher } from "../theme-switcher";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useSidebar } from "@/components/ui/sidebar";

export interface AppSidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onNewChatClick: () => void;
  onSelectChat: (id: string) => void;
  onLogout?: () => void;
  isMobile?: boolean;
}

export function AppSidebar({
  chats,
  activeChatId,
  onNewChatClick,
  onSelectChat,
  onLogout,
  isMobile = false,
}: AppSidebarProps) {
  const { resolvedTheme } = useTheme();
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";

  const logoSrc =
    resolvedTheme === "dark" ? "/logo_dark_theme.jpg" : "/logo_light_theme.jpg";

  return (
    <div className="flex flex-col h-full bg-transparent w-full">
      {/* Sidebar Header */}
      <div
        className={cn(
          "flex items-center p-4 border-b border-border/50 transition-all duration-300 relative",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 overflow-hidden transition-all duration-300",
            collapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"
          )}
        >
          <div className="relative h-8 w-8 rounded bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
            <Image
              src={logoSrc}
              alt="ZeroLM Logo"
              fill
              className="object-cover"
            />
          </div>
          <span className="font-headline font-bold uppercase tracking-wider text-lg">
            ZeroLM
          </span>
        </div>
        {!isMobile && (
          <Button
            variant="outline"
            size="icon"
            className={cn(
              "absolute -right-3 top-6 h-6 w-6 rounded-full bg-background border border-border shadow-md text-muted-foreground hover:text-foreground z-10 transition-all duration-300",
              collapsed ? "-right-3" : "-right-3"
            )}
            onClick={toggleSidebar}
          >
            {collapsed ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" />
            )}
          </Button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-3 space-y-2">
        <Button
          variant="outline"
          className={cn(
            "w-full bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 hover:text-primary transition-all duration-300 shadow-[0_0_15px_rgba(var(--primary),0.1)]",
            collapsed ? "px-0 justify-center" : "justify-start gap-2"
          )}
          onClick={onNewChatClick}
        >
          <Plus className={cn("h-5 w-5", collapsed ? "m-0" : "")} />
          {!collapsed && <span>New Chat</span>}
        </Button>
      </div>

      {/* Chat List */}
      <ScrollArea className="flex-1 px-3 py-2 chat-scrollbar">
        <div className="space-y-1">
          {chats.map((chat) => {
            const Icon = ChatIcons[chat.type];
            const isActive = activeChatId === chat.id;

            return (
              <button
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-2 rounded-lg transition-all duration-200 text-left relative overflow-hidden group",
                  isActive
                    ? "bg-muted shadow-sm"
                    : "hover:bg-muted/50",
                  collapsed ? "justify-center" : ""
                )}
                title={collapsed ? chat.title : undefined}
              >
                {/* Accent Border Indicator (Left) */}
                <div
                  className={cn(
                    "absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full transition-all duration-300",
                    isActive ? "h-full opacity-100" : "h-0 opacity-0 group-hover:h-1/2 group-hover:opacity-50",
                    "bg-primary",
                    chat.type === "YouTube" && "bg-[hsl(0,72%,51%)]",
                    chat.type === "Web" && "bg-[hsl(217,91%,60%)]",
                    chat.type === "Git" && "bg-[hsl(265,89%,61%)]",
                    chat.type === "PDF" && "bg-[hsl(25,95%,53%)]"
                  )}
                />

                <Icon
                  className={cn(
                    "flex-shrink-0 h-4 w-4 transition-colors",
                    collapsed ? "m-0" : "ml-1",
                    isActive ? "text-primary" : "text-muted-foreground",
                    chat.type === "YouTube" && isActive && "text-[hsl(0,72%,51%)]",
                    chat.type === "Web" && isActive && "text-[hsl(217,91%,60%)]",
                    chat.type === "Git" && isActive && "text-[hsl(265,89%,61%)]",
                    chat.type === "PDF" && isActive && "text-[hsl(25,95%,53%)]"
                  )}
                />
                
                {!collapsed && (
                  <div className="flex flex-col flex-1 min-w-0 pr-1">
                    <span
                      className={cn(
                        "text-sm font-medium truncate transition-colors",
                        isActive ? "text-foreground" : "text-foreground/80"
                      )}
                    >
                      {chat.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground opacity-70">
                      {formatDistanceToNow(chat.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div
        className={cn(
          "p-4 border-t border-border/50 flex transition-all duration-300",
          collapsed ? "flex-col items-center gap-4" : "items-center justify-between"
        )}
      >
        {!collapsed && (
          <div className="flex items-center gap-2">
             <div className="status-pulse w-2 h-2 rounded-full bg-primary" title="System Online" />
             <span className="text-xs font-headline tracking-widest text-muted-foreground uppercase">Online</span>
          </div>
        )}
        <div className={cn("flex items-center", collapsed ? "flex-col gap-4" : "gap-2")}>
          <ThemeSwitcher />
          {onLogout && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              className="h-9 w-9 text-muted-foreground hover:text-destructive"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Logout</span>
            </Button>
          )}
        </div>
      </div>
      
    </div>
  );
}
