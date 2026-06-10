"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Chat, ChatType, Message } from "@/lib/types";
import { AppSidebar } from "@/components/chat/app-sidebar";
import { ChatView } from "@/components/chat/chat-view";
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

// Map frontend chat types to backend chat types
const mapToBackendType = (type: ChatType): string => {
  const mapping: Record<ChatType, string> = {
    Normal: "normal_chat",
    YouTube: "yt_chat",
    Web: "web_chat",
    Git: "git_chat",
    PDF: "pdf_chat",
  };
  return mapping[type];
};

export default function ChatPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const handleLogout = () => {
    api.logout();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    router.push("/");
  };

  // Check authentication and load chats on mount
  useEffect(() => {
    // Check if user is authenticated
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.push('/');
      return;
    }
    
    // Verify token is valid by checking current user
    api.getCurrentUser()
      .then(() => {
        // Token is valid, load chats
        loadChats();
      })
      .catch(() => {
        // Token is invalid, redirect to login
        router.push('/');
      });
  }, [router]);

  // Load messages when chat is selected
  useEffect(() => {
    if (activeChatId) {
      loadMessages(activeChatId);
    } else {
      setMessages([]);
    }
  }, [activeChatId]);

  const loadChats = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const backendChats = await api.getChats();
      const frontendChats: Chat[] = backendChats.map((chat) => ({
        id: chat.id.toString(),
        title: chat.title,
        type: chat.type as ChatType,
        createdAt: new Date(chat.created_at),
        vector_db_collection_id: chat.vector_db_collection_id,
      }));
      setChats(frontendChats);
      if (frontendChats.length > 0 && !activeChatId) {
        setActiveChatId(frontendChats[0].id);
      }
    } catch (error: any) {
      console.error("Error loading chats:", error);
      if (error.message === "Unauthorized") {
        router.push("/");
      } else {
        toast({
          title: "Error",
          description: "Failed to load chats",
          variant: "destructive",
        });
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const loadMessages = async (chatId: string) => {
    try {
      setIsLoadingMessages(true);
      const backendMessages = await api.getChatMessages(parseInt(chatId));
      const frontendMessages: Message[] = backendMessages.map((msg) => ({
        id: msg.id.toString(),
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));
      setMessages(frontendMessages);
    } catch (error: any) {
      console.error("Error loading messages:", error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleNewChatSelect = (type?: ChatType) => {
    createNewChat("Normal");
  };

  const createNewChat = async (type: ChatType, source?: string, collectionName?: string) => {
    try {
      const title = source ? `${type}: ${source}` : `${type} Chat`;
      const backendChat = await api.createChat({
        title,
        type,
        vector_db_collection_id: collectionName || undefined,
      });

    const newChat: Chat = {
        id: backendChat.id.toString(),
        title: backendChat.title,
        type: backendChat.type as ChatType,
        createdAt: new Date(backendChat.created_at),
        vector_db_collection_id: backendChat.vector_db_collection_id,
    };

    setChats([newChat, ...chats]);
    setActiveChatId(newChat.id);
    setMessages([]);
    } catch (error: any) {
      console.error("Error creating chat:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create chat",
        variant: "destructive",
      });
    }
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
  };

  const handleSendMessage = async (content: string, files?: File[]) => {
    if (!activeChat) return;

    let imagePath: string | null = null;
    let imageUrl: string | undefined = undefined;

    // Show a temporary message visually right away (optimistic update)
    const userMessageTemplate: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
    };
    
    // Add it to the UI immediately, even before upload finishes
    setMessages((prev) => [...prev, userMessageTemplate]);

    try {
      // 1. Upload files first if present
      if (files && files.length > 0) {
        // Use the first file for DL tool
        const file = files[0];
        const uploadResult = await api.uploadFile(file);
        imagePath = uploadResult.file_path;
        
        // Add absolute API base URL path so the frontend img tag can render it
        imageUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"}${uploadResult.url}`;
        
        // Update user message with the attached image
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === userMessageTemplate.id ? { ...msg, image_url: imageUrl } : msg
          )
        );
      }
    } catch (error) {
      console.error("File upload failed", error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload the image.",
        variant: "destructive",
      });
      // We intentionally do not abort the chat if upload fails, just send text
    }

    const assistantId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };
    setMessages((prev) => [...prev, assistantMessage]);
    setStreamingMessageId(assistantId);

    try {
      const backendType = mapToBackendType(activeChat.type);
      console.log("Sending message:", {
        chatId: activeChat.id,
        chatType: activeChat.type,
        backendType,
        vectorDbCollectionId: activeChat.vector_db_collection_id,
        imagePath,
        message: content.substring(0, 50) + "..."
      });
      
      let fullResponse = "";
      let chunkCount = 0;
      let lastUpdateLength = 0;
      let lastUpdateTime = Date.now();
      let rafId: number | null = null;

      const updateMessage = () => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: fullResponse } : msg
          )
        );
        lastUpdateLength = fullResponse.length;
        lastUpdateTime = Date.now();
        rafId = null;
      };

      await api.streamChat(
        parseInt(activeChat.id),
        content,
        backendType,
        activeChat.vector_db_collection_id || null,
        imagePath,
        (chunk: string) => {
          chunkCount++;
          fullResponse = chunk;
          if (chunkCount === 1 || chunkCount % 20 === 0) {
            console.log(`Received chunk ${chunkCount}, length: ${chunk.length}`);
          }
          
          // More aggressive updates for smoother experience
          const contentChanged = fullResponse.length - lastUpdateLength > 10;
          const timeSinceLastUpdate = Date.now() - lastUpdateTime;
          
          // Update immediately on first chunk or significant changes
          if (chunkCount === 1 || contentChanged || timeSinceLastUpdate > 8) {
            // Cancel any pending RAF
            if (rafId) {
              cancelAnimationFrame(rafId);
            }
            
            // Use requestAnimationFrame for smooth, synchronized updates
            rafId = requestAnimationFrame(updateMessage);
          }
        },
        (newTitle: string) => {
          // Handle title update
          console.log('Title update received:', newTitle);
          setChats((prevChats) => {
            const updatedChats = prevChats.map((chat) =>
              chat.id === activeChat.id ? { ...chat, title: newTitle } : chat
            );
            console.log('Updated chats:', updatedChats);
            return updatedChats;
          });
          // Silently reload chats to sync sidebar without resetting UI state
          loadChats(true).catch((err) => {
            console.error('Error reloading chats after title update:', err);
          });
        }
      );
      
      // Ensure final update
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      updateMessage();

      console.log(`Streaming completed. Total chunks: ${chunkCount}, Final length: ${fullResponse.length}`);

      // Final update to ensure all content is displayed
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: fullResponse } : msg
        )
      );

      // Clear streaming state
      setStreamingMessageId(null);

      // Silently reload chats to sync sidebar titles without resetting UI
      await loadChats(true);
    } catch (error: any) {
      console.error("Error streaming chat:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack
      });
      setStreamingMessageId(null);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                content:
                  error.message ||
                  "Sorry, something went wrong. Please check the connection to the backend.",
              }
            : msg
        )
      );
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center">
        <div className="text-muted-foreground">Loading chats...</div>
      </div>
    );
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": "19rem", "--sidebar-width-icon": "4.5rem" } as React.CSSProperties}>
      <main className="flex h-[100dvh] w-full text-foreground overflow-hidden">
        <Sidebar
          collapsible="icon"
          className="bg-background/30 backdrop-blur-3xl border-r border-border/50"
        >
          <AppSidebar
            chats={chats}
            activeChatId={activeChatId}
            onNewChatClick={() => handleNewChatSelect()}
            onSelectChat={handleSelectChat}
            onLogout={handleLogout}
            isMobile={false}
          />
        </Sidebar>
        <SidebarInset className="bg-transparent m-0 p-0 border-none rounded-none rounded-l-none shadow-none min-h-[100dvh]">
          <div className="flex-1 flex flex-col h-full bg-background/50 backdrop-blur-xl chat-gradient">
            <ChatView
              chat={activeChat}
              messages={messages}
              onSendMessage={handleSendMessage}
              onNewChatSelect={handleNewChatSelect}
              mobileMenu={<SidebarTrigger className="md:hidden" />}
              streamingMessageId={streamingMessageId}
            />
          </div>
        </SidebarInset>
      </main>
    </SidebarProvider>
  );
}
