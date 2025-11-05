"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import TeacherToggles from "@/components/TeacherToggles";

export default function TeacherPanel() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await api.getConversations();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error loading conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Teacher Panel
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Monitor student conversations and provide feedback
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <TeacherToggles />

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Recent Conversations
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
              <p className="mt-4 text-gray-600">Loading conversations...</p>
            </div>
          ) : conversations.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No conversations yet
            </p>
          ) : (
            <div className="space-y-4">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className="border rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">
                        Conversation with {conv.persona_id}
                      </p>
                      <p className="text-sm text-gray-600">
                        Started: {new Date(conv.started_at).toLocaleString()}
                      </p>
                    </div>
                    <button className="text-blue-600 hover:underline text-sm">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
