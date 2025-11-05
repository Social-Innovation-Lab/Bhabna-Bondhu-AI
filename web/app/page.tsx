"use client";

import { useState, useEffect } from "react";
import { Persona, api } from "@/lib/api";
import Chat from "@/components/Chat";
import PersonaBadge from "@/components/PersonaBadge";
import Link from "next/link";

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [gradeLevel, setGradeLevel] = useState<number>(8);
  const [mode, setMode] = useState<'explain' | 'debate' | 'explore'>('explain');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPersonas();
  }, []);

  const loadPersonas = async () => {
    try {
      const data = await api.getPersonas();
      setPersonas(data);
    } catch (error) {
      console.error("Error fetching personas:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md">
              BB
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-indigo-600 bg-clip-text text-transparent">
                Bhabna Bondhu
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Learn from History's Great Minds
              </p>
            </div>
          </div>
          <Link
            href="/teacher"
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 text-sm font-medium"
          >
            Teacher Panel
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {!selectedPersona ? (
          <div className="space-y-6">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-purple-100">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-gray-800">
                  Learning Settings
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    📚 Grade Level
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(Number(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all bg-white text-gray-800 font-medium cursor-pointer hover:border-purple-300"
                  >
                    {[6, 7, 8, 9, 10].map((grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    💬 Conversation Mode
                  </label>
                  <div className="flex gap-2">
                    {(['explain', 'debate', 'explore'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`flex-1 px-3 py-2 rounded-lg transition-all font-medium text-sm ${
                          mode === m
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md transform scale-105'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {m.charAt(0).toUpperCase() + m.slice(1)}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                    {mode === 'explain' && '📖 Get clear explanations with historical context'}
                    {mode === 'debate' && '⚖️ Engage in thoughtful debate and discussion'}
                    {mode === 'explore' && '🔍 Free-form exploration of ideas'}
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center gap-2 mb-5">
                <h2 className="text-2xl font-bold text-gray-800">
                  Choose Your Mentor
                </h2>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                  {personas.length} thinkers
                </span>
              </div>
              
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
                  <p className="mt-4 text-gray-600 font-medium">Loading personas...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {personas.map((persona) => (
                    <PersonaBadge
                      key={persona.id}
                      persona={persona}
                      onClick={() => setSelectedPersona(persona)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <Chat
            persona={selectedPersona}
            onBack={() => setSelectedPersona(null)}
            gradeLevel={gradeLevel}
            mode={mode}
          />
        )}
      </main>
    </div>
  );
}
