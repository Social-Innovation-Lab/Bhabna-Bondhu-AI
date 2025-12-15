"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface FeedbackBarProps {
  messageId: string;
}

export default function FeedbackBar({ messageId }: FeedbackBarProps) {
  const [submitted, setSubmitted] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState<number | null>(null);

  const handleRating = async (value: number) => {
    setRating(value);
    if (value >= 4) {
      try {
        await api.submitFeedback({ message_id: messageId, rating: value });
        setSubmitted(true);
      } catch (error) {
        console.error("Error submitting feedback:", error);
      }
    } else {
      setShowNote(true);
    }
  };

  const submitWithNote = async () => {
    if (rating) {
      try {
        await api.submitFeedback({ message_id: messageId, rating, note: note || undefined });
        setSubmitted(true);
        setShowNote(false);
      } catch (error) {
        console.error("Error submitting feedback:", error);
      }
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-600 font-medium animate-fade-in">
        <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
        Thanks for your feedback!
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500 font-medium">Was this helpful?</span>
        <div className="flex gap-1">
          <button
            onClick={() => handleRating(5)}
            className={`p-2 rounded-lg transition-all hover:scale-110 ${rating === 5 ? 'bg-green-100 scale-110' : 'hover:bg-green-50'}`}
            title="Helpful"
          >
            <span className="text-lg">👍</span>
          </button>
          <button
            onClick={() => handleRating(2)}
            className={`p-2 rounded-lg transition-all hover:scale-110 ${rating === 2 ? 'bg-orange-100 scale-110' : 'hover:bg-orange-50'}`}
            title="Not helpful"
          >
            <span className="text-lg">👎</span>
          </button>
        </div>
      </div>
      
      {showNote && (
        <div className="flex gap-2 animate-fade-in">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How can we improve? (optional)"
            className="flex-1 px-3 py-2 text-sm border border-purple-200 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          />
          <button
            onClick={submitWithNote}
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg hover:shadow-md transition-all"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}
