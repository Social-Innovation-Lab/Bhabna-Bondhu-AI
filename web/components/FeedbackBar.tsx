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
      <div className="text-green-600 text-sm mt-2">
        ✓ Feedback submitted. Thank you!
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-lg p-3 mt-2">
      <p className="text-sm font-medium mb-2 text-gray-700">Teacher Feedback:</p>
      <div className="flex gap-3 items-center">
        <button
          onClick={() => handleRating(1)}
          className={`text-3xl transition-all ${
            rating === 1 ? "scale-110" : "hover:scale-110"
          }`}
          title="Helpful response"
        >
          👍
        </button>
        <button
          onClick={() => handleRating(0)}
          className={`text-3xl transition-all ${
            rating === 0 ? "scale-110" : "hover:scale-110"
          }`}
          title="Needs improvement"
        >
          👎
        </button>
      </div>
      
      {showNote && (
        <div className="mt-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note about what could be improved..."
            className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
          />
          <button
            onClick={handleSubmit}
            className="mt-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 transition-colors"
          >
            Submit Feedback
          </button>
        </div>
      )}
    </div>
  );
}
