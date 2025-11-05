"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface FeedbackBarProps {
  conversationId: string;
  messageId: string;
}

export default function FeedbackBar({ conversationId, messageId }: FeedbackBarProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;

    try {
      await api.submitFeedback({
        conversation_id: conversationId,
        message_id: messageId,
        rating,
        comment: comment || undefined,
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting feedback:", error);
    }
  };

  if (submitted) {
    return (
      <div className="text-green-600 text-sm">
        ✓ Feedback submitted. Thank you!
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded p-3 mt-2">
      <p className="text-sm font-medium mb-2">Teacher Feedback:</p>
      <div className="flex gap-2 mb-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className={`text-2xl ${
              star <= rating ? "text-yellow-400" : "text-gray-300"
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment..."
        className="w-full px-2 py-1 text-sm border rounded"
        rows={2}
      />
      <button
        onClick={handleSubmit}
        disabled={rating === 0}
        className="mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 disabled:bg-gray-300"
      >
        Submit Feedback
      </button>
    </div>
  );
}
