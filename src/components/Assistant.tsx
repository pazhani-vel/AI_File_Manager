import React, { useState, useRef, useEffect } from "react";
import { Send, Terminal, Cpu, Clock, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AudioRecorder } from "./AudioRecorder";
import { ChatMessage } from "@/src/types";
import { cn } from "@/src/lib/utils";

interface AssistantProps {
  onActionComplete: () => void;
}

export function Assistant({ onActionComplete }: AssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (text?: string, audioBlob?: Blob) => {
    if (!text && !audioBlob) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: text || "Audio message recorded",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setInputText("");

    try {
      const formData = new FormData();
      if (text) formData.append("text", text);
      if (audioBlob) formData.append("audio", audioBlob, "recording.webm");

      const response = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.error) throw new Error(data.error);

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
        actionTaken: data.actionTaken,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (data.actionTaken) {
        onActionComplete();
      }
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        role: "assistant",
        content: `Error: ${error.message}. Please check if the API key is set in the Secrets panel.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/50 border-bottom border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            System Online / AI_AGENT_v1.0
          </span>
        </div>
        <div className="flex items-center gap-4 text-zinc-500">
          <Terminal className="w-3 h-3" />
          <Cpu className="w-3 h-3" />
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-20 pointer-events-none">
            <Terminal className="w-12 h-12 text-zinc-400" />
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-center max-w-[200px]">
              Ready for input. Send a command to manage files.
            </p>
          </div>
        )}
        
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex flex-col max-w-[85%]",
                msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div className={cn(
                "px-4 py-2.5 rounded-2xl text-xs font-sans leading-relaxed",
                msg.role === "user" 
                  ? "bg-zinc-800 text-zinc-100 rounded-tr-none" 
                  : "bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-tl-none"
              )}>
                {msg.content}
                {msg.actionTaken && (
                  <div className="mt-2 pt-2 border-t border-zinc-800 flex items-center gap-2 text-[10px] text-green-400 font-mono italic">
                    <div className="w-1 h-1 rounded-full bg-green-400" />
                    ACTION: {msg.actionTaken.type} {msg.actionTaken.filename}
                  </div>
                )}
              </div>
              <span className="text-[9px] font-mono text-zinc-600 mt-1 uppercase">
                {msg.role} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-zinc-500"
          >
            <div className="flex gap-1">
              <span className="w-1 h-1 rounded-full bg-zinc-500 animate-[bounce_1s_infinite_0s]" />
              <span className="w-1 h-1 rounded-full bg-zinc-500 animate-[bounce_1s_infinite_0.2s]" />
              <span className="w-1 h-1 rounded-full bg-zinc-500 animate-[bounce_1s_infinite_0.4s]" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest ml-2">Processing intent...</span>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-zinc-900/30 border-t border-zinc-800">
        <div className="flex items-center gap-3 p-2 bg-zinc-900 rounded-xl border border-zinc-800 focus-within:border-zinc-700 transition-colors">
          <AudioRecorder 
            onRecordingComplete={(blob) => handleSendMessage(undefined, blob)}
            disabled={isLoading}
          />
          
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputText)}
            placeholder="Type your request or use the microphone..."
            className="flex-1 bg-transparent border-none outline-none text-xs font-sans text-zinc-100 placeholder:text-zinc-600 py-2"
            disabled={isLoading}
          />

          <button 
            onClick={() => handleSendMessage(inputText)}
            disabled={isLoading || !inputText.trim()}
            className={cn(
              "p-2 rounded-lg transition-all",
              inputText.trim() 
                ? "bg-zinc-100 text-zinc-950 hover:bg-white" 
                : "text-zinc-600"
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        
        <div className="mt-3 flex items-center justify-between">
           <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-600 uppercase">
             <div className="flex items-center gap-1">
               <Clock className="w-3 h-3" />
               <span>Latency: ~1.2s</span>
             </div>
             <div className="flex items-center gap-1">
               <Cpu className="w-3 h-3" />
               <span>Model: GEMINI-3-FLASH</span>
             </div>
           </div>
           {/* Hint */}
           <span className="text-[10px] font-mono text-zinc-500 italic opacity-50">
             TIP: "Save my grocery list to groceries.txt"
           </span>
        </div>
      </div>
    </div>
  );
}
