"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

import type { Chat, ChatType, Message } from "@/lib/types";
import { ChatMessages } from "./chat-messages";
import { ChatInput } from "./chat-input";
import { Button } from "@/components/ui/button";
import { ChatIcons } from "@/components/chat-icons";
import { Sparkles, Terminal, Cpu, Stethoscope, Image as ImageIcon, Search, MessageSquare, Camera, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useTheme } from "next-themes";

interface ChatViewProps {
  chat?: Chat | null;
  messages: Message[];
  onSendMessage: (content: string, files?: File[]) => void;
  onNewChatSelect: (type: ChatType) => void;
  mobileMenu: React.ReactNode;
  streamingMessageId?: string | null;
  onToggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
}

const chatTypes: { type: ChatType; description: string }[] = [
  { type: "Normal", description: "General conversation" },
  { type: "YouTube", description: "From a YouTube video" },
  { type: "Web", description: "From a webpage" },
  { type: "Git", description: "From a Git repository" },
  { type: "PDF", description: "From a PDF document" },
];

const chatPrompts: Record<ChatType, string[]> = {
  Normal: ["Explain quantum computing in simple terms", "What are the best places to visit in Japan?", "Write a Python script to scrape a website"],
  YouTube: ["Summarize this video", "What are the main points?", "What is the tone of this video?"],
  Web: ["What is this page about?", "Summarize the content of this website", "Extract the key information"],
  Git: ["Explain this repository", "What is the purpose of this architecture?", "How does this function work?"],
  PDF: ["Summarize this document", "What are the key findings?", "Explain the main concepts"],
};

export function ChatView({
  chat,
  messages,
  onSendMessage,
  onNewChatSelect,
  mobileMenu,
  streamingMessageId,
  sidebarCollapsed,
}: ChatViewProps) {
  const [userName, setUserName] = useState<string>("User");
  const { resolvedTheme } = useTheme();
  
  const logoSrc = resolvedTheme === "dark" ? "/logo_dark_theme.jpg" : "/logo_light_theme.jpg";

  useEffect(() => {
    api.getCurrentUser().then((user) => {
      if (user && user.email) {
        const namePart = user.email.split('@')[0];
        const parsedName = namePart.split(/[\.\-_]/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        setUserName(parsedName);
      }
    }).catch(console.error);
  }, []);

  let content;
  if (!chat) {
    content = (
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-y-auto chat-scrollbar">
        <div className="absolute top-4 left-4 z-50">
          {mobileMenu}
        </div>
        
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center space-y-12 py-10">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute -inset-4 rounded-full bg-primary/20 blur-xl animate-pulse" />
                <div className="bg-background border border-primary/30 p-4 rounded-2xl relative shadow-2xl">
                  <Terminal className="h-10 w-10 text-primary" />
                </div>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/50">ZeroLM</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              AI that goes beyond the general model. Explore our specialized, multimodal agent capabilities below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
            {[
              { id: "General", title: "General Chat", desc: "Converse with our advanced language model", Icon: MessageSquare },
              { id: "Medical", title: "Medical Analysis", desc: "Analyze bone X-rays for fractures using AI", Icon: Stethoscope },
              { id: "Gen", title: "Image Generation", desc: "Create stunning visuals using SDXL", Icon: ImageIcon },
              { id: "Vision", title: "Image Captioning", desc: "Describe any image using BLIP-2 Vision", Icon: Camera },
              { id: "OCR", title: "Text Extraction", desc: "Read and extract text from images via OCR", Icon: FileText },
              { id: "Search", title: "Web Search", desc: "Find real-time information from the internet", Icon: Search },
            ].map(({ id, title, desc, Icon }) => (
              <button
                key={id}
                className="group relative text-left bg-card border border-border/50 rounded-xl p-6 transition-all duration-300 hover:shadow-2xl hover:border-primary/50 overflow-hidden"
                onClick={() => onNewChatSelect("Normal")}
              >
                {/* Hover Glow Effect */}
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="flex items-start gap-4 relative z-10">
                  <div className="bg-primary/10 p-3 rounded-lg group-hover:bg-primary/20 transition-colors">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 text-balance">
                      {desc}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  } else {
    const Icon = ChatIcons[chat.type];

    content = (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Modern Header Bar */}
         <header className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-background/50 backdrop-blur-md z-20 shrink-0">
          <div className="flex items-center gap-3">
             <div className="md:hidden">
               {mobileMenu}
             </div>
             <div className="hidden md:flex items-center gap-2 px-2">
                 <Icon className="h-5 w-5 text-muted-foreground" />
                 <h2 className="text-sm font-medium font-headline truncate max-w-[200px] lg:max-w-[400px]">
                   {messages.length === 0 ? "ZeroLM" : (chat.title === "Normal Chat" ? "ZeroLM Chat" : chat.title)}
                 </h2>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Status Indicator */}
             <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-muted/30 rounded-full border border-border/50 shadow-sm">
               {streamingMessageId ? (
                 <>
                   <div className="flex items-end h-3 gap-[2px]">
                     <span className="equalizer-bar bg-primary" />
                     <span className="equalizer-bar bg-primary" />
                     <span className="equalizer-bar bg-primary" />
                   </div>
                   <span className="text-[10px] uppercase font-headline tracking-widest text-primary font-semibold">Generating</span>
                 </>
               ) : (
                 <>
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                   <span className="text-[10px] uppercase font-headline tracking-widest text-muted-foreground font-semibold">Ready</span>
                 </>
               )}
             </div>
          </div>
        </header>

        {messages.length > 0 ? (
          <div className="flex-1 overflow-hidden relative">
            <ChatMessages messages={messages} streamingMessageId={streamingMessageId} />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto flex flex-col chat-scrollbar">
            <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-3xl mx-auto w-full min-h-[400px]">
              <div className="relative mb-6 flex justify-center">
                 <div className="absolute -inset-1 rounded-md bg-primary/60 blur-xl opacity-90" />
                 <div className="relative h-16 w-16 overflow-hidden rounded-md flex flex-shrink-0 items-center justify-center bg-transparent">
                    <Image
                      src={logoSrc}
                      alt="ZeroLM Logo"
                      fill
                      className="object-cover"
                    />
                 </div>
              </div>
              <h2 className="text-2xl font-bold font-headline mb-3">{`Welcome, ${userName}`}</h2>
              <p className="text-muted-foreground mb-10 max-w-md mx-auto">How can I help you today?</p>
              
              <div className="mt-8 flex flex-col items-center w-full max-w-lg mx-auto">
                 <div className="flex justify-center items-center gap-8 text-muted-foreground/40 animate-in fade-in slide-in-from-bottom-4 duration-1000 fill-mode-both" style={{ animationDelay: '0.2s' }}>
                    <div className="flex flex-col items-center gap-2 transition-colors hover:text-primary/80 cursor-default">
                       <Terminal className="h-5 w-5" />
                       <span className="text-[10px] uppercase font-semibold tracking-widest">Code</span>
                    </div>
                    <div className="h-6 w-[1px] bg-border/50" />
                    <div className="flex flex-col items-center gap-2 transition-colors hover:text-primary/80 cursor-default">
                       <Sparkles className="h-5 w-5" />
                       <span className="text-[10px] uppercase font-semibold tracking-widest">Create</span>
                    </div>
                    <div className="h-6 w-[1px] bg-border/50" />
                    <div className="flex flex-col items-center gap-2 transition-colors hover:text-primary/80 cursor-default">
                       <Cpu className="h-5 w-5" />
                       <span className="text-[10px] uppercase font-semibold tracking-widest">Analyze</span>
                    </div>
                 </div>
                 
                 <div className="mt-12 flex gap-3 items-center px-4 py-2 rounded-full bg-muted/20 border border-border/30 shadow-sm animate-in fade-in zoom-in-95 duration-1000 fill-mode-both" style={{ animationDelay: '0.6s' }}>
                    <div className="relative flex h-2 w-2">
                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                       <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </div>
                    <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Secure connection established</span>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {content}
      {chat && (
        <div className="border-t border-border/50 bg-background/50 backdrop-blur-xl shrink-0">
           <ChatInput onSendMessage={onSendMessage} disabled={!!streamingMessageId} />
        </div>
      )}
    </>
  );
}
