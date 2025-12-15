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
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 overflow-hidden">
      <div className="relative bg-gradient-to-r from-purple-600 to-indigo-600 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
              <span className="text-4xl">{persona.avatar}</span>
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">
                {persona.display_name}
              </h2>
              <p className="text-sm text-purple-100">{persona.era}</p>
              <div className="flex gap-2 mt-1.5">
                <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </span>
                <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  Grade {gradeLevel}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition-all font-medium border border-white/30"
          >
            ← Back
          </button>
        </div>
      </div>

      <SafetyNotice flagged={moderationFlagged} message={moderationMessage} />

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-purple-50/30 to-transparent min-h-[300px]">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="inline-block p-5 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl mb-4 shadow-md">
              <span className="text-6xl">{persona.avatar}</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Welcome! Chat with {persona.display_name}
            </h3>
            <p className="text-base text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">
              {persona.safe_topics?.length > 0 
                ? `Ask about ${persona.safe_topics.slice(0, 2).join(', ')}, or explore any topic!`
                : 'Ask any question and explore ideas together!'}
            </p>
            {persona.sample_questions?.length > 0 && (
              <div className="bg-white rounded-xl p-5 max-w-lg mx-auto border border-purple-100 shadow-md">
                <p className="font-bold text-purple-700 mb-4 text-base">💡 Try asking:</p>
                <div className="space-y-3 text-left">
                  {persona.sample_questions.slice(0, 3).map((q: string, i: number) => (
                    <button 
                      key={i} 
                      onClick={() => setInput(q)}
                      className="w-full flex items-start gap-3 text-base text-gray-700 bg-purple-50 p-3 rounded-lg hover:bg-purple-100 transition-colors text-left"
                    >
                      <span className="text-purple-600 font-bold">•</span>
                      <span>{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
        {messages.map((msg, idx) => (
          <Message
            key={idx}
            message={msg}
            personaAvatar={persona.avatar}
          />
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl px-5 py-3 shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {lastMessageId && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
        <div className="px-6 pb-2">
          <FeedbackBar messageId={lastMessageId} />
        </div>
      )}

      <div className="p-4 bg-white/50 backdrop-blur-sm border-t border-purple-100">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask ${persona.display_name} a question...`}
            className="flex-1 px-4 py-3 border-2 border-purple-200 rounded-xl resize-none focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all bg-white placeholder-gray-400"
            rows={2}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
