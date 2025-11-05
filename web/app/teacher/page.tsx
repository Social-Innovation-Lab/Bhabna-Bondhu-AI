"use client";

import { useState, useEffect } from "react";
import { api, Persona } from "@/lib/api";
import Link from "next/link";

interface FeedbackEntry {
  id: number;
  message_id: number;
  rating: number;
  note: string | null;
  created_at: string;
}

export default function TeacherPanel() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [disabledPersonas, setDisabledPersonas] = useState<Set<string>>(new Set());
  const [conversations, setConversations] = useState<any[]>([]);
  const [feedbackData, setFeedbackData] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [personasData, convsData] = await Promise.all([
        api.getPersonas(),
        api.getConversations(),
      ]);
      setPersonas(personasData);
      setConversations(convsData.conversations || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const togglePersona = (personaId: string) => {
    setDisabledPersonas((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(personaId)) {
        newSet.delete(personaId);
      } else {
        newSet.add(personaId);
      }
      return newSet;
    });
  };

  const exportToCSV = () => {
    const headers = ['Conversation ID', 'Persona', 'Grade Level', 'Messages', 'Created At'];
    const rows = conversations.map((conv) => [
      conv.id,
      conv.persona_id,
      conv.grade_level || 'N/A',
      conv.message_count || 0,
      new Date(conv.created_at).toLocaleString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Teacher Panel
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Monitor student conversations and manage personas
              </p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
            >
              Back to Chat
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Persona Management
            </h2>
            <span className="text-sm text-gray-600">
              {personas.length - disabledPersonas.size} of {personas.length} active
            </span>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {personas.map((persona) => {
                const isDisabled = disabledPersonas.has(persona.id);
                return (
                  <div
                    key={persona.id}
                    className={`border rounded-lg p-4 transition-all ${
                      isDisabled ? 'bg-gray-100 opacity-60' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{persona.avatar}</span>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {persona.display_name}
                          </h3>
                          <p className="text-xs text-gray-600">{persona.era}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => togglePersona(persona.id)}
                        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                          isDisabled
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {isDisabled ? 'Enable' : 'Disable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-xs text-gray-500 mt-4">
            Note: Disabling a persona only affects this panel view. Backend changes require server configuration.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Recent Conversations
            </h2>
            <button
              onClick={exportToCSV}
              disabled={conversations.length === 0}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm"
            >
              Export CSV
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
              <p className="mt-4 text-gray-600">Loading conversations...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No conversations yet</p>
              <p className="text-sm text-gray-400 mt-2">
                Conversations will appear here once students start chatting
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Conversation ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Persona
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade Level
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Messages
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {conversations.slice(0, 20).map((conv, idx) => (
                    <tr key={conv.id || idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-gray-900">
                        {conv.id ? conv.id.substring(0, 8) + '...' : 'N/A'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {conv.persona_id || 'Unknown'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {conv.grade_level || 'N/A'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {conv.message_count || 0}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {conv.created_at ? new Date(conv.created_at).toLocaleString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Teacher Tips</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use the 👍/👎 feedback buttons to rate AI responses</li>
            <li>• Monitor conversations for inappropriate content (all messages are moderated)</li>
            <li>• Export conversation data to CSV for analysis</li>
            <li>• Disable personas temporarily if you want to limit student choices</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
