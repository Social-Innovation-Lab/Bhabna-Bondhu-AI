"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface FeedbackBarProps {
  messageId: string;
}

export default function FeedbackBar({ messageId }: FeedbackBarProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleRating = async (value: number) => {
    setRating(value);
    if (value === 1) {
      setShowNote(false);
      try {
        await api.submitFeedback({
          message_id: messageId,
          rating: value,
        });
        setSubmitted(true);
      } catch (error) {
        console.error("Error submitting feedback:", error);
      }
    } else {
      setShowNote(true);
    }
  };

  const handleSubmit = async () => {
    if (rating === null) return;

    try {
      await api.submitFeedback({
        message_id: messageId,
        rating,
        note: note || undefined,
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting feedback:", error);
    }
  };

  if (submitted) {
    return (
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-3 animate-fade-in">
        <div className="flex items-center gap-2 text-green-700">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium">Feedback submitted. Thank you!</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-4 shadow-sm">
      <p className="text-sm font-semibold mb-3 text-purple-800 flex items-center gap-2">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        Teacher Feedback
      </p>
      <div className="flex gap-4 items-center">
        <button
          onClick={() => handleRating(1)}
          className={`group flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            rating === 1 
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md transform scale-105' 
              : 'bg-white hover:bg-green-50 text-gray-700 hover:shadow-md border border-purple-200'
          }`}
          title="Helpful response"
        >
          <span className="text-2xl transform group-hover:scale-110 transition-transform">👍</span>
          <span className="text-sm font-medium">Helpful</span>
        </button>
        <button
          onClick={() => handleRating(0)}
          className={`group flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            rating === 0 
              ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md transform scale-105' 
              : 'bg-white hover:bg-orange-50 text-gray-700 hover:shadow-md border border-purple-200'
          }`}
          title="Needs improvement"
        >
          <span className="text-2xl transform group-hover:scale-110 transition-transform">👎</span>
          <span className="text-sm font-medium">Improve</span>
        </button>
      </div>
      
      {showNote && (
        <div className="mt-4 animate-fade-in">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What could be improved? (Optional)"
            className="w-full px-4 py-3 text-sm border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all bg-white placeholder-gray-400"
            rows={3}
          />
          <button
            onClick={handleSubmit}
            className="mt-3 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm rounded-lg hover:shadow-lg transition-all font-medium transform hover:-translate-y-0.5"
          >
            Submit Feedback
          </button>
        </div>
      )}
    </div>
  );
}
