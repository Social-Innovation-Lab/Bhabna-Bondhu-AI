"use client";

import { useState, useEffect, useRef } from "react";
import { Persona, ChatMessage, api } from "@/lib/api";
import Message from "./Message";
import SafetyNotice from "./SafetyNotice";
import FeedbackBar from "./FeedbackBar";

interface ChatProps {
  persona: Persona;
  onBack: () => void;
  gradeLevel: number;
  mode: 'explain' | 'debate' | 'explore';
}

export default function Chat({ persona, onBack, gradeLevel, mode }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);
  const [moderationFlagged, setModerationFlagged] = useState(false);
  const [moderationMessage, setModerationMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setModerationFlagged(false);

    try {
      const response = await api.sendMessage({
        persona_id: persona.id,
        message: userMessage.content,
        conversation_id: conversationId || undefined,
        history: [...messages, userMessage],
        grade_level: gradeLevel,
        mode: mode,
      });

      if (!conversationId) {
        setConversationId(response.conversation_id);
      }

      if (response.moderation_flagged) {
        setModerationFlagged(true);
        setModerationMessage("Your message was flagged for inappropriate content.");
        setMessages((prev) => prev.slice(0, -1));
      } else {
        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: response.response,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        setLastMessageId(String(response.message_id));
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      if (error.message.includes("not appropriate")) {
        setModerationFlagged(true);
        setModerationMessage(error.message);
        setMessages((prev) => prev.slice(0, -1));
      } else {
        const errorMessage: ChatMessage = {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col glass rounded-3xl shadow-xl shadow-purple-500/10 border border-white/50 overflow-hidden" style={{ height: 'calc(100vh - 160px)', minHeight: '500px' }}>
      <div className="flex-shrink-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-white/5"></div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl border border-white/30">
              <span className="text-3xl">{persona.avatar}</span>
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold drop-shadow-md">
                {persona.display_name}
              </h2>
              <p className="text-sm text-white/80">{persona.era}</p>
              <div className="flex gap-2 mt-1.5">
                <span className="text-xs bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full font-medium border border-white/20">
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </span>
                <span className="text-xs bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full font-medium border border-white/20">
                  Grade {gradeLevel}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white text-sm rounded-xl hover:bg-white/30 transition-all font-semibold border border-white/30 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>
      </div>

      <SafetyNotice flagged={moderationFlagged} message={moderationMessage} />

      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-purple-50/50 to-white/80">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-8 animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 via-indigo-500 to-pink-500 flex items-center justify-center shadow-xl shadow-purple-500/30 mb-5 animate-float">
              <span className="text-5xl">{persona.avatar}</span>
            </div>
            <h3 className="text-2xl font-bold text-gradient mb-2 text-center">
              Chat with {persona.display_name}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md text-center">
              {persona.safe_topics?.length > 0 
                ? `Ask about ${persona.safe_topics.slice(0, 2).join(', ')}, or explore any topic!`
                : 'Ask any question and explore ideas together!'}
            </p>
            {persona.sample_questions?.length > 0 && (
              <div className="glass rounded-2xl p-5 w-full max-w-lg border border-purple-200/50 shadow-lg">
                <p className="font-bold text-purple-700 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center">💡</span>
                  Try asking:
                </p>
                <div className="space-y-2">
                  {persona.sample_questions.slice(0, 3).map((q: string, i: number) => (
                    <button 
                      key={i} 
                      onClick={() => setInput(q)}
                      className="w-full flex items-start gap-3 text-sm text-gray-700 bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-xl hover:from-purple-100 hover:to-indigo-100 transition-all text-left group border border-purple-100"
                    >
                      <span className="text-purple-500 group-hover:scale-110 transition-transform">→</span>
                      <span>{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <Message
            key={idx}
            message={msg}
            personaAvatar={persona.avatar}
          />
        ))}
        
        {loading && (
          <div className="flex justify-start animate-fade-in">
            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl px-5 py-3 shadow-sm border border-purple-200/50">
              <div className="flex space-x-1.5">
                <div className="w-2.5 h-2.5 bg-purple-500 rounded-full animate-bounce"></div>
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                <div className="w-2.5 h-2.5 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {lastMessageId && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
        <div className="flex-shrink-0 px-5 py-2 border-t border-purple-100/50 bg-white/50">
          <FeedbackBar messageId={lastMessageId} />
        </div>
      )}

      <div className="flex-shrink-0 p-4 bg-white/80 backdrop-blur-sm border-t border-purple-100">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask ${persona.display_name} a question...`}
            className="flex-1 px-5 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all bg-white text-gray-800 placeholder-gray-400"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="btn-primary px-5 py-3 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2 font-semibold"
          >
            <span className="hidden sm:inline">Send</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
