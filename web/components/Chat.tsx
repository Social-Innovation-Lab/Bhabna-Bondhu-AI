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
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-4">
          <span className="text-4xl">{persona.avatar}</span>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {persona.display_name}
            </h2>
            <p className="text-sm text-gray-600">{persona.era}</p>
            <p className="text-xs text-indigo-600 mt-1">
              Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)} | Grade {gradeLevel}
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
        >
          Change Persona
        </button>
      </div>

      <SafetyNotice flagged={moderationFlagged} message={moderationMessage} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p className="text-lg">Start a conversation with {persona.display_name}!</p>
            <p className="text-sm mt-2">
              Try asking about {persona.safe_topics[0]} or {persona.safe_topics[1]}.
            </p>
            <div className="mt-4 text-xs text-gray-400">
              <p className="font-semibold mb-1">Sample questions:</p>
              {persona.sample_questions.slice(0, 2).map((q, i) => (
                <p key={i}>• {q}</p>
              ))}
            </div>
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
          <div className="flex justify-start mb-4">
            <div className="bg-gray-200 rounded-lg px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {lastMessageId && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
        <div className="px-4">
          <FeedbackBar messageId={lastMessageId} />
        </div>
      )}

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask ${persona.display_name} a question...`}
            className="flex-1 px-4 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
