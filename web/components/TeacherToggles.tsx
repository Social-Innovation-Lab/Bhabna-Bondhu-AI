"use client";

import { useState } from "react";

export default function TeacherToggles() {
  const [showFeedback, setShowFeedback] = useState(true);
  const [showSources, setShowSources] = useState(true);

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <h3 className="font-semibold mb-3">Teacher Options</h3>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={showFeedback}
            onChange={(e) => setShowFeedback(e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm">Show feedback options</span>
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={showSources}
            onChange={(e) => setShowSources(e.target.checked)}
            className="mr-2"
          />
          <span className="text-sm">Show RAG sources</span>
        </label>
      </div>
    </div>
  );
}
